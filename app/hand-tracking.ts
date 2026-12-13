/**
 * Hand gesture control module for a Three.js anatomy viewer.
 *
 * Uses the browser's built-in camera + simple skin-color / motion detection
 * to derive rotation, zoom, and explode gestures — no external ML packages required.
 */

// ---------------------------------------------------------------------------
// Public interfaces
// ---------------------------------------------------------------------------

export interface HandGestures {
  /** Normalized –1..1 hand position for orbit control. */
  rotation: { x: number; y: number };
  /** 0 = no change, positive = zoom in, negative = zoom out. */
  zoom: number;
  /** –1 = no gesture, 0..1 = spread amount for explode slider. */
  explode: number;
  /** Whether a hand is currently detected. */
  active: boolean;
}

export interface HandTracker {
  start(): Promise<void>;
  stop(): void;
  getGestures(): HandGestures;
  isRunning(): boolean;
  getVideoElement(): HTMLVideoElement | null;
  dispose(): void;
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

const VIDEO_WIDTH = 320;
const VIDEO_HEIGHT = 240;

/** Target detection rate — we skip frames to stay around 15 fps. */
const TARGET_INTERVAL_MS = 1000 / 15;

/** Minimum number of skin-colored pixels to consider a "hand" detected. */
const MIN_SKIN_PIXELS = 120;

/**
 * Convert an RGB pixel to HSV and return whether it falls inside a
 * generous skin-color range.  The thresholds are intentionally broad so
 * that a variety of skin tones are captured while keeping the algorithm
 * simple (no ML model needed).
 */
function isSkinColor(r: number, g: number, b: number): boolean {
  // ---- RGB pre-filter (fast rejection) ----
  if (r < 50 || g < 30 || b < 15) return false;
  if (r <= g || r <= b) return false;
  const diff = r - Math.min(g, b);
  if (diff < 15) return false;

  // ---- Convert to HSV ----
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  if (delta === 0) return false;

  let h: number;
  if (max === r) {
    h = ((g - b) / delta) % 6;
  } else if (max === g) {
    h = (b - r) / delta + 2;
  } else {
    h = (r - g) / delta + 4;
  }
  h = Math.round(h * 60);
  if (h < 0) h += 360;

  const s = delta / max; // 0..1
  const v = max / 255;   // 0..1

  // Skin hue roughly 0–50°, saturation 0.1–0.75, value > 0.2
  return h <= 50 && s >= 0.1 && s <= 0.75 && v >= 0.2;
}

/** Simple exponential moving-average smoother. */
function ema(prev: number, next: number, alpha: number): number {
  return prev + alpha * (next - prev);
}

// ---------------------------------------------------------------------------
// Blob detection result
// ---------------------------------------------------------------------------

interface BlobResult {
  /** Total skin pixels found. */
  count: number;
  /** Centroid X in pixel coords (0..width). */
  cx: number;
  /** Centroid Y in pixel coords (0..height). */
  cy: number;
  /** Bounding-box area in pixels² (width×height of the skin region). */
  bboxArea: number;
  /**
   * Spread metric: ratio of the bounding-box area to the square of the
   * image diagonal.  Higher values ⇒ the skin-colored region spans more
   * of the frame, which we interpret as the hand being spread open.
   */
  spread: number;
}

function detectSkinBlob(
  data: Uint8ClampedArray,
  width: number,
  height: number,
): BlobResult {
  let count = 0;
  let sumX = 0;
  let sumY = 0;

  let minX = width;
  let maxX = 0;
  let minY = height;
  let maxY = 0;

  // Process every other pixel for speed (still gives good coverage at 320×240).
  for (let y = 0; y < height; y += 2) {
    const rowOffset = y * width * 4;
    for (let x = 0; x < width; x += 2) {
      const idx = rowOffset + x * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      if (isSkinColor(r, g, b)) {
        count++;
        sumX += x;
        sumY += y;

        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (count === 0) {
    return { count: 0, cx: width / 2, cy: height / 2, bboxArea: 0, spread: 0 };
  }

  const cx = sumX / count;
  const cy = sumY / count;

  const bboxW = maxX - minX;
  const bboxH = maxY - minY;
  const bboxArea = bboxW * bboxH;

  const diagSquared = width * width + height * height;
  const spread = Math.min(bboxArea / diagSquared, 1);

  return { count, cx, cy, bboxArea, spread };
}

// ---------------------------------------------------------------------------
// Tracker implementation
// ---------------------------------------------------------------------------

function createDefaultGestures(): HandGestures {
  return {
    rotation: { x: 0, y: 0 },
    zoom: 0,
    explode: -1,
    active: false,
  };
}

export function createHandTracker(): HandTracker {
  // State -------------------------------------------------------------------
  let videoElement: HTMLVideoElement | null = null;
  let canvasElement: HTMLCanvasElement | null = null;
  let canvasCtx: CanvasRenderingContext2D | null = null;
  let stream: MediaStream | null = null;
  let running = false;
  let disposed = false;
  let rafId: number | null = null;

  // Smoothed gesture state
  let gestures: HandGestures = createDefaultGestures();

  // For zoom delta computation we track the previous bbox area.
  let prevBboxArea = 0;

  // For spread we track a baseline established when the hand first appears.
  let baselineSpread = 0;
  let baselineEstablished = false;

  // Timestamp of the last detection pass (for frame-rate throttling).
  let lastDetectionTime = 0;

  // Frame counter: used to periodically recalibrate the spread baseline.
  let framesWithHand = 0;

  // EMA smoothing factor (higher = more responsive, noisier).
  const SMOOTH = 0.35;

  // -----------------------------------------------------------------------
  // Detection loop
  // -----------------------------------------------------------------------

  function tick(timestamp: number): void {
    if (!running) return;

    // Schedule next frame first so we keep ticking even if detection throws.
    rafId = requestAnimationFrame(tick);

    // Throttle to ~15 fps.
    if (timestamp - lastDetectionTime < TARGET_INTERVAL_MS) return;
    lastDetectionTime = timestamp;

    if (
      !videoElement ||
      !canvasCtx ||
      videoElement.readyState < HTMLMediaElement.HAVE_CURRENT_DATA
    ) {
      return;
    }

    // Draw current video frame to offscreen canvas.
    canvasCtx.drawImage(videoElement, 0, 0, VIDEO_WIDTH, VIDEO_HEIGHT);
    const imageData = canvasCtx.getImageData(0, 0, VIDEO_WIDTH, VIDEO_HEIGHT);

    const blob = detectSkinBlob(imageData.data, VIDEO_WIDTH, VIDEO_HEIGHT);

    if (blob.count < MIN_SKIN_PIXELS) {
      // No hand detected — decay toward neutral.
      gestures = {
        rotation: {
          x: ema(gestures.rotation.x, 0, SMOOTH * 0.5),
          y: ema(gestures.rotation.y, 0, SMOOTH * 0.5),
        },
        zoom: ema(gestures.zoom, 0, SMOOTH),
        explode: -1,
        active: false,
      };
      prevBboxArea = 0;
      baselineEstablished = false;
      framesWithHand = 0;
      return;
    }

    framesWithHand++;

    // ---- Rotation ----
    // Map centroid from pixel space (0..width, 0..height) to –1..1.
    // Mirror X so moving the hand right rotates the model right.
    const rawX = -((blob.cx / VIDEO_WIDTH) * 2 - 1);
    const rawY = (blob.cy / VIDEO_HEIGHT) * 2 - 1;
    const smoothX = ema(gestures.rotation.x, rawX, SMOOTH);
    const smoothY = ema(gestures.rotation.y, rawY, SMOOTH);

    // ---- Zoom ----
    // Compare current bbox area to previous; a growing area → zoom in.
    let zoomDelta = 0;
    if (prevBboxArea > 0) {
      const areaChange = (blob.bboxArea - prevBboxArea) / (VIDEO_WIDTH * VIDEO_HEIGHT);
      // Scale & clamp so the value is in a usable range.
      zoomDelta = Math.max(-1, Math.min(1, areaChange * 8));
    }
    prevBboxArea = blob.bboxArea;
    const smoothZoom = ema(gestures.zoom, zoomDelta, SMOOTH);

    // ---- Explode (spread) ----
    // Establish a baseline spread after a short warm-up period so that a
    // relaxed hand maps to 0 and a fully spread hand maps to ~1.
    let explodeValue: number = -1;
    if (!baselineEstablished && framesWithHand > 8) {
      baselineSpread = blob.spread;
      baselineEstablished = true;
    }
    if (baselineEstablished) {
      const range = Math.max(blob.spread - baselineSpread, 0);
      // Normalize: a spread increase of ~0.15 maps to 1.0.
      explodeValue = Math.min(range / 0.15, 1);
    }

    gestures = {
      rotation: { x: smoothX, y: smoothY },
      zoom: smoothZoom,
      explode: explodeValue,
      active: true,
    };
  }

  // -----------------------------------------------------------------------
  // Public API
  // -----------------------------------------------------------------------

  const tracker: HandTracker = {
    async start(): Promise<void> {
      if (disposed) return;
      if (running) return;

      // Check secure camera API availability before creating DOM nodes.
      if (!navigator.mediaDevices?.getUserMedia) {
        gestures = createDefaultGestures();
        return;
      }

      // Create video element.
      videoElement = document.createElement("video");
      videoElement.setAttribute("autoplay", "");
      videoElement.setAttribute("playsinline", "");
      videoElement.setAttribute("muted", "");
      videoElement.muted = true;
      videoElement.style.display = "none";
      document.body.appendChild(videoElement);

      // Create offscreen canvas for pixel analysis.
      canvasElement = document.createElement("canvas");
      canvasElement.width = VIDEO_WIDTH;
      canvasElement.height = VIDEO_HEIGHT;
      canvasElement.style.display = "none";
      const ctx = canvasElement.getContext("2d", { willReadFrequently: true });
      if (!ctx) {
        // Extremely unlikely, but handle gracefully.
        videoElement.remove();
        videoElement = null;
        canvasElement = null;
        gestures = createDefaultGestures();
        return;
      }
      canvasCtx = ctx;

      // Request camera access.
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "user",
            width: { ideal: VIDEO_WIDTH },
            height: { ideal: VIDEO_HEIGHT },
          },
          audio: false,
        });
      } catch {
        // Permission denied or no camera — clean up elements and silently degrade.
        videoElement.remove();
        videoElement = null;
        canvasElement = null;
        canvasCtx = null;
        gestures = createDefaultGestures();
        return;
      }

      videoElement.srcObject = stream;
      void videoElement.play().catch(() => {});

      // Wait for the video to be ready before starting the detection loop.
      await new Promise<void>((resolve) => {
        if (!videoElement) {
          resolve();
          return;
        }
        const onReady = (): void => {
          videoElement?.removeEventListener("loadeddata", onReady);
          resolve();
        };
        if (videoElement.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
          resolve();
        } else {
          videoElement.addEventListener("loadeddata", onReady);
        }
      });

      running = true;
      lastDetectionTime = 0;
      prevBboxArea = 0;
      baselineEstablished = false;
      framesWithHand = 0;
      gestures = createDefaultGestures();
      rafId = requestAnimationFrame(tick);
    },

    stop(): void {
      running = false;

      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }

      // Stop all camera tracks.
      if (stream) {
        for (const track of stream.getTracks()) {
          track.stop();
        }
        stream = null;
      }

      if (videoElement) {
        videoElement.srcObject = null;
      }

      gestures = createDefaultGestures();
      prevBboxArea = 0;
      baselineEstablished = false;
      framesWithHand = 0;
    },

    getGestures(): HandGestures {
      return { ...gestures, rotation: { ...gestures.rotation } };
    },

    isRunning(): boolean {
      return running;
    },

    getVideoElement(): HTMLVideoElement | null {
      return videoElement;
    },

    dispose(): void {
      if (disposed) return;
      disposed = true;

      tracker.stop();

      if (videoElement) {
        videoElement.remove();
        videoElement = null;
      }

      if (canvasElement) {
        canvasElement.remove();
        canvasElement = null;
      }
      canvasCtx = null;
    },
  };

  return tracker;
}

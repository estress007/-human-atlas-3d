import * as T from 'three';

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

export type PhysiologyMode = 'cardiovascular' | 'respiratory' | 'nervous' | 'off';

// ---------------------------------------------------------------------------
// Path helpers
// ---------------------------------------------------------------------------

interface PathDef {
  waypoints: T.Vector3[];
  totalLength: number;
  segLengths: number[];
}

function buildPath(pts: T.Vector3[]): PathDef {
  const segLengths: number[] = [];
  let totalLength = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const d = pts[i].distanceTo(pts[i + 1]);
    segLengths.push(d);
    totalLength += d;
  }
  return { waypoints: pts, totalLength, segLengths };
}

function samplePath(path: PathDef, t01: number, out: T.Vector3): void {
  const dist = ((t01 % 1) + 1) % 1 * path.totalLength;
  let accum = 0;
  for (let i = 0; i < path.segLengths.length; i++) {
    const seg = path.segLengths[i];
    if (accum + seg >= dist) {
      const f = (dist - accum) / seg;
      out.lerpVectors(path.waypoints[i], path.waypoints[i + 1], f);
      return;
    }
    accum += seg;
  }
  out.copy(path.waypoints[path.waypoints.length - 1]);
}

// ---------------------------------------------------------------------------
// Predefined vessel / airway / nerve paths
// ---------------------------------------------------------------------------

function makeCardiovascularPaths(): { arterial: PathDef[]; venous: PathDef[] } {
  const arterial: PathDef[] = [];
  const venous: PathDef[] = [];

  // Aorta arch → descending aorta
  arterial.push(buildPath([
    new T.Vector3(0.05, 1.15, 0.08),
    new T.Vector3(0.0, 1.25, 0.06),
    new T.Vector3(-0.04, 1.30, 0.04),
    new T.Vector3(0.0, 1.35, 0.0),
    new T.Vector3(0.06, 1.30, -0.02),
    new T.Vector3(0.04, 1.20, -0.01),
    new T.Vector3(0.02, 1.05, 0.0),
    new T.Vector3(0.01, 0.85, 0.02),
    new T.Vector3(0.0, 0.65, 0.03),
    new T.Vector3(0.0, 0.45, 0.02),
  ]));

  // Left carotid
  arterial.push(buildPath([
    new T.Vector3(0.0, 1.30, 0.04),
    new T.Vector3(-0.06, 1.40, 0.03),
    new T.Vector3(-0.08, 1.50, 0.02),
    new T.Vector3(-0.06, 1.60, 0.01),
  ]));

  // Right carotid
  arterial.push(buildPath([
    new T.Vector3(0.0, 1.30, 0.04),
    new T.Vector3(0.06, 1.40, 0.03),
    new T.Vector3(0.08, 1.50, 0.02),
    new T.Vector3(0.06, 1.60, 0.01),
  ]));

  // Left subclavian → arm
  arterial.push(buildPath([
    new T.Vector3(-0.04, 1.30, 0.04),
    new T.Vector3(-0.15, 1.28, 0.03),
    new T.Vector3(-0.28, 1.20, 0.02),
    new T.Vector3(-0.35, 1.05, 0.01),
    new T.Vector3(-0.38, 0.85, 0.0),
  ]));

  // Right subclavian → arm
  arterial.push(buildPath([
    new T.Vector3(0.06, 1.30, -0.02),
    new T.Vector3(0.15, 1.28, 0.0),
    new T.Vector3(0.28, 1.20, 0.01),
    new T.Vector3(0.35, 1.05, 0.01),
    new T.Vector3(0.38, 0.85, 0.0),
  ]));

  // Iliac left
  arterial.push(buildPath([
    new T.Vector3(0.0, 0.45, 0.02),
    new T.Vector3(-0.06, 0.35, 0.02),
    new T.Vector3(-0.10, 0.20, 0.01),
    new T.Vector3(-0.12, 0.0, 0.01),
  ]));

  // Iliac right
  arterial.push(buildPath([
    new T.Vector3(0.0, 0.45, 0.02),
    new T.Vector3(0.06, 0.35, 0.02),
    new T.Vector3(0.10, 0.20, 0.01),
    new T.Vector3(0.12, 0.0, 0.01),
  ]));

  // Venous return paths (roughly mirrored, shifted slightly)
  venous.push(buildPath([
    new T.Vector3(0.0, 0.45, -0.02),
    new T.Vector3(0.01, 0.65, -0.03),
    new T.Vector3(0.01, 0.85, -0.02),
    new T.Vector3(0.02, 1.05, -0.01),
    new T.Vector3(0.04, 1.15, 0.04),
  ]));

  venous.push(buildPath([
    new T.Vector3(-0.06, 1.58, -0.01),
    new T.Vector3(-0.07, 1.48, 0.0),
    new T.Vector3(-0.05, 1.38, 0.01),
    new T.Vector3(0.0, 1.28, 0.02),
    new T.Vector3(0.04, 1.15, 0.04),
  ]));

  venous.push(buildPath([
    new T.Vector3(0.06, 1.58, -0.01),
    new T.Vector3(0.07, 1.48, 0.0),
    new T.Vector3(0.05, 1.38, 0.01),
    new T.Vector3(0.0, 1.28, 0.02),
    new T.Vector3(0.04, 1.15, 0.04),
  ]));

  venous.push(buildPath([
    new T.Vector3(-0.36, 0.85, -0.02),
    new T.Vector3(-0.33, 1.05, -0.01),
    new T.Vector3(-0.26, 1.18, 0.0),
    new T.Vector3(-0.14, 1.26, 0.02),
    new T.Vector3(0.04, 1.15, 0.04),
  ]));

  venous.push(buildPath([
    new T.Vector3(0.36, 0.85, -0.02),
    new T.Vector3(0.33, 1.05, -0.01),
    new T.Vector3(0.26, 1.18, 0.0),
    new T.Vector3(0.14, 1.26, 0.02),
    new T.Vector3(0.04, 1.15, 0.04),
  ]));

  venous.push(buildPath([
    new T.Vector3(-0.11, 0.0, -0.01),
    new T.Vector3(-0.09, 0.20, -0.01),
    new T.Vector3(-0.05, 0.35, -0.02),
    new T.Vector3(0.0, 0.45, -0.02),
  ]));

  venous.push(buildPath([
    new T.Vector3(0.11, 0.0, -0.01),
    new T.Vector3(0.09, 0.20, -0.01),
    new T.Vector3(0.05, 0.35, -0.02),
    new T.Vector3(0.0, 0.45, -0.02),
  ]));

  return { arterial, venous };
}

function makeRespiratoryPaths(): { o2: PathDef[]; co2: PathDef[] } {
  const o2: PathDef[] = [];
  const co2: PathDef[] = [];

  // Trachea → left main bronchus → branches
  o2.push(buildPath([
    new T.Vector3(0.0, 1.45, 0.06),
    new T.Vector3(0.0, 1.38, 0.05),
    new T.Vector3(0.0, 1.30, 0.04),
    new T.Vector3(-0.04, 1.25, 0.03),
    new T.Vector3(-0.10, 1.20, 0.02),
    new T.Vector3(-0.14, 1.16, 0.01),
  ]));

  o2.push(buildPath([
    new T.Vector3(0.0, 1.45, 0.06),
    new T.Vector3(0.0, 1.38, 0.05),
    new T.Vector3(0.0, 1.30, 0.04),
    new T.Vector3(-0.04, 1.25, 0.03),
    new T.Vector3(-0.08, 1.22, 0.04),
    new T.Vector3(-0.12, 1.20, 0.05),
  ]));

  // Trachea → right main bronchus → branches
  o2.push(buildPath([
    new T.Vector3(0.0, 1.45, 0.06),
    new T.Vector3(0.0, 1.38, 0.05),
    new T.Vector3(0.0, 1.30, 0.04),
    new T.Vector3(0.04, 1.26, 0.03),
    new T.Vector3(0.10, 1.22, 0.02),
    new T.Vector3(0.13, 1.18, 0.01),
  ]));

  o2.push(buildPath([
    new T.Vector3(0.0, 1.45, 0.06),
    new T.Vector3(0.0, 1.38, 0.05),
    new T.Vector3(0.0, 1.30, 0.04),
    new T.Vector3(0.04, 1.26, 0.03),
    new T.Vector3(0.08, 1.24, 0.04),
    new T.Vector3(0.11, 1.22, 0.06),
  ]));

  // CO2 paths – reverse direction (alveoli → trachea → out)
  co2.push(buildPath([
    new T.Vector3(-0.14, 1.16, 0.01),
    new T.Vector3(-0.10, 1.20, 0.02),
    new T.Vector3(-0.04, 1.25, 0.03),
    new T.Vector3(0.0, 1.30, 0.04),
    new T.Vector3(0.0, 1.38, 0.05),
    new T.Vector3(0.0, 1.45, 0.06),
  ]));

  co2.push(buildPath([
    new T.Vector3(-0.12, 1.20, 0.05),
    new T.Vector3(-0.08, 1.22, 0.04),
    new T.Vector3(-0.04, 1.25, 0.03),
    new T.Vector3(0.0, 1.30, 0.04),
    new T.Vector3(0.0, 1.38, 0.05),
    new T.Vector3(0.0, 1.45, 0.06),
  ]));

  co2.push(buildPath([
    new T.Vector3(0.13, 1.18, 0.01),
    new T.Vector3(0.10, 1.22, 0.02),
    new T.Vector3(0.04, 1.26, 0.03),
    new T.Vector3(0.0, 1.30, 0.04),
    new T.Vector3(0.0, 1.38, 0.05),
    new T.Vector3(0.0, 1.45, 0.06),
  ]));

  co2.push(buildPath([
    new T.Vector3(0.11, 1.22, 0.06),
    new T.Vector3(0.08, 1.24, 0.04),
    new T.Vector3(0.04, 1.26, 0.03),
    new T.Vector3(0.0, 1.30, 0.04),
    new T.Vector3(0.0, 1.38, 0.05),
    new T.Vector3(0.0, 1.45, 0.06),
  ]));

  return { o2, co2 };
}

function makeNervousPaths(): PathDef[] {
  const paths: PathDef[] = [];

  // Spinal cord main
  paths.push(buildPath([
    new T.Vector3(0.0, 1.55, -0.02),
    new T.Vector3(0.0, 1.45, -0.03),
    new T.Vector3(0.0, 1.30, -0.04),
    new T.Vector3(0.0, 1.15, -0.04),
    new T.Vector3(0.0, 1.00, -0.04),
    new T.Vector3(0.0, 0.85, -0.03),
    new T.Vector3(0.0, 0.70, -0.02),
    new T.Vector3(0.0, 0.55, -0.01),
  ]));

  // Left brachial plexus
  paths.push(buildPath([
    new T.Vector3(0.0, 1.55, -0.02),
    new T.Vector3(0.0, 1.45, -0.03),
    new T.Vector3(0.0, 1.30, -0.04),
    new T.Vector3(-0.08, 1.26, -0.03),
    new T.Vector3(-0.18, 1.20, -0.02),
    new T.Vector3(-0.28, 1.10, -0.01),
    new T.Vector3(-0.34, 0.95, 0.0),
  ]));

  // Right brachial plexus
  paths.push(buildPath([
    new T.Vector3(0.0, 1.55, -0.02),
    new T.Vector3(0.0, 1.45, -0.03),
    new T.Vector3(0.0, 1.30, -0.04),
    new T.Vector3(0.08, 1.26, -0.03),
    new T.Vector3(0.18, 1.20, -0.02),
    new T.Vector3(0.28, 1.10, -0.01),
    new T.Vector3(0.34, 0.95, 0.0),
  ]));

  // Left sciatic
  paths.push(buildPath([
    new T.Vector3(0.0, 1.55, -0.02),
    new T.Vector3(0.0, 1.30, -0.04),
    new T.Vector3(0.0, 1.00, -0.04),
    new T.Vector3(0.0, 0.70, -0.02),
    new T.Vector3(-0.04, 0.55, -0.02),
    new T.Vector3(-0.08, 0.40, -0.01),
    new T.Vector3(-0.10, 0.20, 0.0),
    new T.Vector3(-0.10, 0.0, 0.01),
  ]));

  // Right sciatic
  paths.push(buildPath([
    new T.Vector3(0.0, 1.55, -0.02),
    new T.Vector3(0.0, 1.30, -0.04),
    new T.Vector3(0.0, 1.00, -0.04),
    new T.Vector3(0.0, 0.70, -0.02),
    new T.Vector3(0.04, 0.55, -0.02),
    new T.Vector3(0.08, 0.40, -0.01),
    new T.Vector3(0.10, 0.20, 0.0),
    new T.Vector3(0.10, 0.0, 0.01),
  ]));

  // Left intercostal
  paths.push(buildPath([
    new T.Vector3(0.0, 1.55, -0.02),
    new T.Vector3(0.0, 1.30, -0.04),
    new T.Vector3(0.0, 1.15, -0.04),
    new T.Vector3(-0.06, 1.12, -0.02),
    new T.Vector3(-0.12, 1.10, 0.02),
    new T.Vector3(-0.14, 1.10, 0.06),
  ]));

  // Right intercostal
  paths.push(buildPath([
    new T.Vector3(0.0, 1.55, -0.02),
    new T.Vector3(0.0, 1.30, -0.04),
    new T.Vector3(0.0, 1.15, -0.04),
    new T.Vector3(0.06, 1.12, -0.02),
    new T.Vector3(0.12, 1.10, 0.02),
    new T.Vector3(0.14, 1.10, 0.06),
  ]));

  return paths;
}

// ---------------------------------------------------------------------------
// Shader sources
// ---------------------------------------------------------------------------

const PARTICLE_VERT = /* glsl */ `
  attribute float aProgress;
  attribute float aPathIndex;
  attribute float aSize;

  uniform float uTime;
  uniform float uSpeed;
  uniform float uCount;
  // Path data passed as a texture isn't practical here so we compute on CPU
  // and write positions directly. The vertex shader simply passes them through.

  varying float vAlpha;

  void main() {
    vAlpha = 1.0;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * (300.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const PARTICLE_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float alpha = smoothstep(0.5, 0.1, d) * uOpacity * vAlpha;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

// ---------------------------------------------------------------------------
// Particle subsystem builder
// ---------------------------------------------------------------------------

interface ParticleSubsystem {
  points: T.Points;
  posAttr: T.BufferAttribute;
  progressArr: Float32Array;
  pathIndices: Uint16Array;
  paths: PathDef[];
  speed: number;
  count: number;
  material: T.ShaderMaterial;
}

function createParticleSubsystem(
  count: number,
  paths: PathDef[],
  color: T.Color,
  speed: number,
  pointSize: number,
): ParticleSubsystem {
  const positions = new Float32Array(count * 3);
  const progressArr = new Float32Array(count);
  const pathIndices = new Uint16Array(count);
  const sizes = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const pi = i % paths.length;
    pathIndices[i] = pi;
    progressArr[i] = Math.random();
    sizes[i] = pointSize * (0.6 + Math.random() * 0.8);

    const tmp = new T.Vector3();
    samplePath(paths[pi], progressArr[i], tmp);
    positions[i * 3] = tmp.x;
    positions[i * 3 + 1] = tmp.y;
    positions[i * 3 + 2] = tmp.z;
  }

  const geom = new T.BufferGeometry();
  const posAttr = new T.BufferAttribute(positions, 3);
  posAttr.setUsage(T.DynamicDrawUsage);
  geom.setAttribute('position', posAttr);
  geom.setAttribute('aSize', new T.BufferAttribute(sizes, 1));
  geom.setAttribute('aProgress', new T.BufferAttribute(progressArr, 1));
  geom.setAttribute('aPathIndex', new T.BufferAttribute(new Float32Array(pathIndices), 1));

  const material = new T.ShaderMaterial({
    uniforms: {
      uColor: { value: color },
      uOpacity: { value: 1.0 },
      uTime: { value: 0 },
      uSpeed: { value: speed },
      uCount: { value: count },
    },
    vertexShader: PARTICLE_VERT,
    fragmentShader: PARTICLE_FRAG,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });

  const points = new T.Points(geom, material);
  points.frustumCulled = false;

  return { points, posAttr, progressArr, pathIndices, paths, speed, count, material };
}

function updateParticleSubsystem(
  sub: ParticleSubsystem,
  dt: number,
  speedOverride?: number,
  jitter?: number,
): void {
  const sp = speedOverride ?? sub.speed;
  const tmp = new T.Vector3();
  const j = jitter ?? 0;
  for (let i = 0; i < sub.count; i++) {
    sub.progressArr[i] += sp * dt;
    if (sub.progressArr[i] > 1) sub.progressArr[i] -= 1;
    if (sub.progressArr[i] < 0) sub.progressArr[i] += 1;

    samplePath(sub.paths[sub.pathIndices[i]], sub.progressArr[i], tmp);

    if (j > 0) {
      tmp.x += (Math.random() - 0.5) * j;
      tmp.y += (Math.random() - 0.5) * j;
      tmp.z += (Math.random() - 0.5) * j;
    }

    sub.posAttr.setXYZ(i, tmp.x, tmp.y, tmp.z);
  }
  sub.posAttr.needsUpdate = true;
}

function disposeSubsystem(sub: ParticleSubsystem): void {
  sub.points.geometry.dispose();
  sub.material.dispose();
}

// ---------------------------------------------------------------------------
// Heart pulsation mesh
// ---------------------------------------------------------------------------

function createHeartMesh(): T.Mesh {
  // Simplified heart representation as a low-poly sphere scaled to approximate shape.
  const geom = new T.SphereGeometry(0.045, 12, 10);
  // Squash a bit
  geom.scale(1.0, 1.15, 0.85);

  const mat = new T.MeshBasicMaterial({
    color: 0xcc2222,
    transparent: true,
    opacity: 0.55,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });

  const mesh = new T.Mesh(geom, mat);
  mesh.position.set(0.05, 1.15, 0.06);
  return mesh;
}

// ---------------------------------------------------------------------------
// Main factory
// ---------------------------------------------------------------------------

export function createPhysiologySystem(scene: T.Scene) {
  // ---- Cardiovascular ----
  const cvPaths = makeCardiovascularPaths();
  const arterialSub = createParticleSubsystem(
    450,
    cvPaths.arterial,
    new T.Color(0xff3333),
    0.18,
    3.5,
  );
  const venousSub = createParticleSubsystem(
    350,
    cvPaths.venous,
    new T.Color(0x3355cc),
    0.14,
    3.0,
  );

  const heartMesh = createHeartMesh();

  const cvGroup = new T.Group();
  cvGroup.name = 'physiology_cardiovascular';
  cvGroup.add(arterialSub.points);
  cvGroup.add(venousSub.points);
  cvGroup.add(heartMesh);
  cvGroup.visible = false;
  scene.add(cvGroup);

  // ---- Respiratory ----
  const respPaths = makeRespiratoryPaths();
  const o2Sub = createParticleSubsystem(
    100,
    respPaths.o2,
    new T.Color(0x00eeff),
    0.22,
    3.0,
  );
  const co2Sub = createParticleSubsystem(
    100,
    respPaths.co2,
    new T.Color(0xff6633),
    0.18,
    2.8,
  );

  const respGroup = new T.Group();
  respGroup.name = 'physiology_respiratory';
  respGroup.add(o2Sub.points);
  respGroup.add(co2Sub.points);
  respGroup.visible = false;
  scene.add(respGroup);

  // ---- Nervous ----
  const nervePaths = makeNervousPaths();
  const nerveSub = createParticleSubsystem(
    300,
    nervePaths,
    new T.Color(0xffffaa),
    0.35,
    2.6,
  );

  const nerveGroup = new T.Group();
  nerveGroup.name = 'physiology_nervous';
  nerveGroup.add(nerveSub.points);
  nerveGroup.visible = false;
  scene.add(nerveGroup);

  // ---- Pulse speed uniform for nervous mode ----
  let pulseSpeed = 1.5;

  // ---- Update / dispose ----

  function update(dt: number, mode: PhysiologyMode, time: number): void {
    cvGroup.visible = mode === 'cardiovascular';
    respGroup.visible = mode === 'respiratory';
    nerveGroup.visible = mode === 'nervous';

    if (mode === 'cardiovascular') {
      updateParticleSubsystem(arterialSub, dt);
      updateParticleSubsystem(venousSub, dt);

      // Heart pulsation: scale oscillation ~72 bpm → period ~0.833s
      const heartRate = 72;
      const beatPhase = (time * heartRate / 60) % 1;
      const beatScale = 1.0 + 0.12 * Math.pow(Math.sin(beatPhase * Math.PI * 2), 2);
      heartMesh.scale.setScalar(beatScale);

      // Slight opacity pulse on heart mesh
      const mat = heartMesh.material as T.MeshBasicMaterial;
      mat.opacity = 0.45 + 0.2 * Math.pow(Math.sin(beatPhase * Math.PI * 2), 2);
    }

    if (mode === 'respiratory') {
      // Breathing cycle 3.5s period
      const breathCycle = 3.5;
      const breathPhase = (time % breathCycle) / breathCycle;
      // Inhale first half, exhale second half
      const breathFactor = Math.sin(breathPhase * Math.PI * 2);

      // Vary O2 speed based on inhalation (faster when inhaling)
      const o2Speed = 0.22 + 0.12 * Math.max(0, breathFactor);
      const co2Speed = 0.18 + 0.12 * Math.max(0, -breathFactor);

      updateParticleSubsystem(o2Sub, dt, o2Speed, 0.003);
      updateParticleSubsystem(co2Sub, dt, co2Speed, 0.003);

      // Pulsate opacity to simulate lung expansion / contraction
      const o2Opacity = 0.7 + 0.3 * Math.max(0, breathFactor);
      const co2Opacity = 0.7 + 0.3 * Math.max(0, -breathFactor);
      o2Sub.material.uniforms.uOpacity.value = o2Opacity;
      co2Sub.material.uniforms.uOpacity.value = co2Opacity;
    }

    if (mode === 'nervous') {
      // Clamp pulseSpeed
      const clampedSpeed = Math.max(0.5, Math.min(3.0, pulseSpeed));

      // Update nerve particles with pulsed speed variation
      const pulseWave = 0.5 + 0.5 * Math.sin(time * clampedSpeed * 4.0);
      const effectiveSpeed = 0.35 * clampedSpeed * (0.6 + 0.8 * pulseWave);

      updateParticleSubsystem(nerveSub, dt, effectiveSpeed, 0.002);

      // Brightness pulsation
      nerveSub.material.uniforms.uOpacity.value = 0.6 + 0.4 * pulseWave;
    }
  }

  function dispose(): void {
    disposeSubsystem(arterialSub);
    disposeSubsystem(venousSub);
    disposeSubsystem(o2Sub);
    disposeSubsystem(co2Sub);
    disposeSubsystem(nerveSub);

    heartMesh.geometry.dispose();
    (heartMesh.material as T.MeshBasicMaterial).dispose();

    scene.remove(cvGroup);
    scene.remove(respGroup);
    scene.remove(nerveGroup);
  }

  return { update, dispose };
}

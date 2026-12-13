// organ-inspector.ts
// Deep Organ Layer Inspector — detailed organ inspection data for a 3D anatomy app.
// Provides internal layers, cellular structure, and physiological mechanisms
// for major organs when they are isolated for inspection.

export interface OrganLayer {
  name: string;
  depth: number; // 0.0 (outermost) to 1.0 (innermost)
  color: string; // hex color
  opacity: number; // 0.0-1.0
  description: string;
}

export interface CellularDetail {
  name: string;
  description: string;
  function: string;
}

export interface PhysiologicalStep {
  step: number;
  title: string;
  description: string;
}

export interface OrganInspection {
  organName: string;
  overview: string;
  layers: OrganLayer[];
  cells: CellularDetail[];
  mechanism: PhysiologicalStep[];
}

// ---------------------------------------------------------------------------
// Organ data registry
// ---------------------------------------------------------------------------

const ORGAN_DATA: Record<string, OrganInspection> = {};

function register(data: OrganInspection, ...aliases: string[]): void {
  const key = data.organName.toLowerCase();
  ORGAN_DATA[key] = data;
  for (const alias of aliases) {
    ORGAN_DATA[alias.toLowerCase()] = data;
  }
}

// ===== 1. HEART =============================================================

register(
  {
    organName: "Heart",
    overview:
      "The heart is a muscular organ roughly the size of a closed fist that pumps blood through the circulatory system via rhythmic contractions. It consists of four chambers—two atria and two ventricles—enclosed by three distinct tissue layers and governed by an intrinsic electrical conduction system.",
    layers: [
      {
        name: "Pericardium",
        depth: 0.0,
        color: "#D4C5A9",
        opacity: 0.3,
        description:
          "A double-walled fibroserous sac that encloses the heart and the roots of the great vessels. It contains pericardial fluid that reduces friction during heartbeat.",
      },
      {
        name: "Epicardium",
        depth: 0.15,
        color: "#F2D68A",
        opacity: 0.5,
        description:
          "The visceral layer of the serous pericardium, composed of mesothelium and connective tissue. It harbors coronary blood vessels and adipose tissue that cushion the heart.",
      },
      {
        name: "Myocardium",
        depth: 0.45,
        color: "#C0392B",
        opacity: 0.9,
        description:
          "The thick muscular middle layer composed of cardiac muscle fibers (cardiomyocytes) arranged in spiral bundles. It is responsible for the contractile force that ejects blood from the chambers.",
      },
      {
        name: "Endocardium",
        depth: 0.8,
        color: "#F5B7B1",
        opacity: 0.7,
        description:
          "A thin endothelial lining covering the inner surface of the heart chambers and valves. It provides a smooth, anti-thrombogenic surface for blood flow and is continuous with the endothelium of blood vessels.",
      },
      {
        name: "Cardiac Skeleton",
        depth: 1.0,
        color: "#ECF0F1",
        opacity: 0.6,
        description:
          "Dense connective tissue rings (annuli fibrosi) that anchor the heart valves and electrically insulate the atria from the ventricles. It provides structural support for valve attachment.",
      },
    ],
    cells: [
      {
        name: "Cardiomyocytes",
        description:
          "Striated, branching muscle cells connected end-to-end by intercalated discs containing gap junctions and desmosomes. They comprise approximately 75% of myocardial volume.",
        function:
          "Generate contractile force through coordinated sarcomere shortening driven by calcium-induced calcium release from the sarcoplasmic reticulum.",
      },
      {
        name: "Purkinje Fibers",
        description:
          "Specialized large-diameter cardiac muscle fibers with fewer myofibrils and abundant glycogen. They form the terminal branches of the His-Purkinje conduction network.",
        function:
          "Rapidly conduct electrical impulses (at 1–4 m/s) throughout the ventricular myocardium to ensure synchronized contraction of both ventricles from apex to base.",
      },
      {
        name: "Pacemaker Cells (Nodal Cells)",
        description:
          "Small, pale-staining cells concentrated in the sinoatrial (SA) and atrioventricular (AV) nodes with few organized myofibrils. They exhibit spontaneous diastolic depolarization.",
        function:
          "Initiate and regulate the intrinsic heart rate (~60–100 bpm) through automatic rhythmic depolarization driven by funny current (If) channels and T-type calcium channels.",
      },
      {
        name: "Cardiac Fibroblasts",
        description:
          "Flat, spindle-shaped connective tissue cells that constitute the majority of cells in the heart by number. They are embedded in the extracellular matrix between cardiomyocytes.",
        function:
          "Synthesize and maintain the collagen-rich extracellular matrix that provides structural integrity, and participate in wound repair following myocardial injury.",
      },
    ],
    mechanism: [
      {
        step: 1,
        title: "SA Node Depolarization",
        description:
          "The sinoatrial node spontaneously depolarizes due to the slow inward leak of sodium through HCN channels (funny current), reaching threshold and firing an action potential that spreads across both atria via internodal pathways and gap junctions.",
      },
      {
        step: 2,
        title: "Atrial Contraction (Atrial Systole)",
        description:
          "The electrical wave depolarizes atrial cardiomyocytes, triggering calcium-induced calcium release and coordinated contraction of both atria. This 'atrial kick' tops off ventricular filling with approximately 20–30% additional blood volume.",
      },
      {
        step: 3,
        title: "AV Node Delay",
        description:
          "The impulse reaches the atrioventricular node, where slow-conducting nodal cells impose a ~0.1-second delay. This pause ensures the atria have fully emptied before the ventricles begin contracting.",
      },
      {
        step: 4,
        title: "Ventricular Depolarization",
        description:
          "The signal travels rapidly through the Bundle of His, bifurcates into left and right bundle branches, and disperses through the Purkinje fiber network, depolarizing the ventricular myocardium from the apex upward.",
      },
      {
        step: 5,
        title: "Ventricular Contraction (Ventricular Systole)",
        description:
          "Ventricular cardiomyocytes contract in a coordinated wringing motion, generating pressures sufficient to eject blood through the pulmonary and aortic semilunar valves into the pulmonary artery and aorta respectively.",
      },
      {
        step: 6,
        title: "Isovolumetric Relaxation and Diastole",
        description:
          "Ventricular muscle relaxes, semilunar valves close (producing the second heart sound S2), and pressure drops below atrial pressure. The AV valves open, and passive ventricular filling begins, completing the cardiac cycle.",
      },
    ],
  },
  "cardiac",
);

// ===== 2. LUNG ==============================================================

const lungInspection: OrganInspection = {
  organName: "Lung",
  overview:
    "The lungs are paired, spongy respiratory organs that occupy most of the thoracic cavity. The right lung has three lobes and the left has two. Together they present roughly 70 m² of surface area for gas exchange, facilitated by approximately 300 million alveoli and a dual blood supply from the pulmonary and bronchial circulations.",
  layers: [
    {
      name: "Visceral Pleura",
      depth: 0.0,
      color: "#D5DBDB",
      opacity: 0.25,
      description:
        "A thin serous membrane of mesothelium and underlying connective tissue that tightly adheres to the lung surface. It secretes pleural fluid into the pleural cavity to reduce friction during respiration.",
    },
    {
      name: "Subpleural Connective Tissue",
      depth: 0.12,
      color: "#AEB6BF",
      opacity: 0.35,
      description:
        "A thin layer of elastic and collagenous fibers beneath the visceral pleura that contributes to lung elastic recoil. It contains lymphatic vessels that drain interstitial fluid.",
    },
    {
      name: "Lung Parenchyma",
      depth: 0.3,
      color: "#F1948A",
      opacity: 0.7,
      description:
        "The functional tissue of the lung composed of bronchioles, alveolar ducts, and alveolar sacs supported by delicate elastic connective tissue septa. This spongy tissue is responsible for the bulk of gas exchange.",
    },
    {
      name: "Bronchioles",
      depth: 0.55,
      color: "#E8DAEF",
      opacity: 0.6,
      description:
        "Small conducting airways (< 1 mm diameter) lacking cartilage, lined by ciliated columnar and Clara cells. Terminal bronchioles transition into respiratory bronchioles where gas exchange begins.",
    },
    {
      name: "Alveolar Ducts",
      depth: 0.75,
      color: "#FADBD8",
      opacity: 0.5,
      description:
        "Elongated passages lined almost entirely by alveolar openings and thin smooth muscle knobs. They connect respiratory bronchioles to alveolar sacs and increase the surface area for diffusion.",
    },
    {
      name: "Alveoli",
      depth: 1.0,
      color: "#FDEDEC",
      opacity: 0.45,
      description:
        "Tiny thin-walled air sacs (~200 µm diameter) surrounded by dense capillary networks. Their extremely thin epithelial-endothelial barrier (~0.2 µm) permits rapid diffusion of O₂ and CO₂ between air and blood.",
    },
  ],
  cells: [
    {
      name: "Type I Pneumocytes (Squamous Alveolar Cells)",
      description:
        "Extremely thin, flat epithelial cells covering approximately 95% of the alveolar surface area despite comprising only about 40% of alveolar epithelial cells by number. Their cytoplasm can be as thin as 0.1 µm.",
      function:
        "Form the primary gas-exchange barrier; their extreme thinness minimizes diffusion distance for O₂ and CO₂ across the alveolar-capillary membrane.",
    },
    {
      name: "Type II Pneumocytes (Great Alveolar Cells)",
      description:
        "Cuboidal epithelial cells with characteristic lamellar bodies visible by electron microscopy. They account for roughly 60% of alveolar cells by number but only 5% of surface area.",
      function:
        "Synthesize, secrete, and recycle pulmonary surfactant—a phospholipid-protein mixture that lowers alveolar surface tension and prevents atelectasis. They also serve as progenitor cells for Type I pneumocytes.",
    },
    {
      name: "Alveolar Macrophages (Dust Cells)",
      description:
        "Large, mobile phagocytic cells derived from blood monocytes that freely roam the alveolar surface. They are the first line of immune defense in the lower respiratory tract.",
      function:
        "Engulf and digest inhaled pathogens, particulate matter, and cellular debris via phagocytosis, and present antigens to initiate adaptive immune responses when necessary.",
    },
    {
      name: "Club Cells (Clara Cells)",
      description:
        "Non-ciliated, dome-shaped secretory cells found predominantly in the terminal and respiratory bronchioles. They contain abundant smooth endoplasmic reticulum and secretory granules.",
      function:
        "Secrete surfactant-like proteins (CC16) and anti-inflammatory substances that protect the bronchiolar epithelium, and serve as progenitor cells for bronchiolar epithelial repair.",
    },
  ],
  mechanism: [
    {
      step: 1,
      title: "Air Intake (Inspiration)",
      description:
        "Contraction of the diaphragm and external intercostal muscles expands the thoracic cavity, creating negative intrapleural pressure (~-6 cmH₂O) that draws atmospheric air through the nose or mouth into the trachea.",
    },
    {
      step: 2,
      title: "Bronchial Tree Conduction",
      description:
        "Inhaled air passes through the trachea, primary bronchi, and progressively smaller bronchioles. The mucociliary escalator in these conducting airways filters, warms, and humidifies the air before it reaches the gas-exchange region.",
    },
    {
      step: 3,
      title: "Alveolar Filling",
      description:
        "Air reaches the respiratory bronchioles, alveolar ducts, and finally the alveolar sacs. Surfactant produced by Type II pneumocytes reduces surface tension, preventing alveolar collapse and ensuring even ventilation.",
    },
    {
      step: 4,
      title: "Oxygen Diffusion",
      description:
        "Oxygen (PO₂ ~104 mmHg in alveolar air) diffuses across the thin alveolar-capillary membrane into pulmonary capillary blood (PO₂ ~40 mmHg), driven by the partial pressure gradient. O₂ binds to hemoglobin in red blood cells.",
    },
    {
      step: 5,
      title: "Carbon Dioxide Diffusion",
      description:
        "Carbon dioxide (PCO₂ ~45 mmHg in venous blood) diffuses in the opposite direction into the alveolar space (PCO₂ ~40 mmHg). Despite a smaller pressure gradient, CO₂'s high solubility ensures efficient elimination.",
    },
    {
      step: 6,
      title: "Exhalation (Expiration)",
      description:
        "The diaphragm and external intercostals relax, allowing elastic recoil of the lungs and chest wall to passively decrease thoracic volume, increasing alveolar pressure above atmospheric and driving CO₂-enriched air out through the airways.",
    },
  ],
};

register(lungInspection, "right lung", "left lung", "lungs");

// ===== 3. KIDNEY =============================================================

register(
  {
    organName: "Kidney",
    overview:
      "The kidneys are bean-shaped retroperitoneal organs (~11 cm long) that filter approximately 180 liters of plasma per day, producing 1–2 liters of urine. Each kidney contains roughly one million nephrons that regulate fluid balance, electrolyte concentrations, acid-base homeostasis, and blood pressure via the renin-angiotensin-aldosterone system.",
    layers: [
      {
        name: "Renal Capsule",
        depth: 0.0,
        color: "#F5CBA7",
        opacity: 0.3,
        description:
          "A tough, fibrous connective tissue capsule that encases the kidney, providing physical protection and maintaining its shape. It serves as a barrier against infection and trauma.",
      },
      {
        name: "Renal Cortex",
        depth: 0.2,
        color: "#E74C3C",
        opacity: 0.8,
        description:
          "The outer reddish-brown region containing the glomeruli, proximal and distal convoluted tubules, and cortical collecting ducts. It receives about 90% of renal blood flow and is the primary site of filtration and reabsorption.",
      },
      {
        name: "Renal Medulla",
        depth: 0.55,
        color: "#C0392B",
        opacity: 0.75,
        description:
          "The inner region organized into 8–18 cone-shaped renal pyramids containing loops of Henle and collecting ducts. The medullary osmotic gradient (up to 1200 mOsm/kg at the papillae) is critical for urine concentration.",
      },
      {
        name: "Renal Columns",
        depth: 0.7,
        color: "#D98880",
        opacity: 0.6,
        description:
          "Extensions of cortical tissue that project between adjacent renal pyramids (columns of Bertin). They contain interlobar blood vessels and provide structural support.",
      },
      {
        name: "Renal Pelvis",
        depth: 0.9,
        color: "#F9E79F",
        opacity: 0.5,
        description:
          "A funnel-shaped cavity lined with transitional epithelium that collects urine from the major calyces. It narrows to form the ureter and propels urine via peristaltic contractions.",
      },
      {
        name: "Renal Hilum",
        depth: 1.0,
        color: "#FAD7A0",
        opacity: 0.4,
        description:
          "The medial concavity where the renal artery, renal vein, lymphatics, nerves, and ureter enter or exit the kidney. It is the gateway for all vascular and urinary connections.",
      },
    ],
    cells: [
      {
        name: "Podocytes",
        description:
          "Highly specialized octopus-shaped epithelial cells that wrap around glomerular capillaries with interdigitating foot processes (pedicels) separated by filtration slits (~25–60 nm wide).",
        function:
          "Form the final layer of the glomerular filtration barrier; the slit diaphragms between pedicels selectively restrict passage of plasma proteins larger than ~70 kDa while permitting water and small solutes.",
      },
      {
        name: "Proximal Tubule Cells",
        description:
          "Tall cuboidal epithelial cells with a prominent brush border (microvilli) and abundant mitochondria packed in basolateral infoldings. They line the proximal convoluted and straight tubules.",
        function:
          "Reabsorb approximately 65–70% of filtered sodium, water, glucose, amino acids, and bicarbonate via both active transport (Na⁺/K⁺-ATPase) and passive paracellular pathways.",
      },
      {
        name: "Loop of Henle Cells",
        description:
          "Thin-limb cells are flat squamous cells permeable to water (descending) or ions (thin ascending), while thick ascending limb cells are cuboidal with high mitochondrial density.",
        function:
          "Establish and maintain the cortico-medullary osmotic gradient via countercurrent multiplication; the thick ascending limb actively transports NaCl out via the NKCC2 co-transporter without water.",
      },
      {
        name: "Collecting Duct Cells (Principal and Intercalated)",
        description:
          "Principal cells are pale with few organelles and express aquaporin-2 water channels. Intercalated cells are darker with abundant mitochondria and carbonic anhydrase.",
        function:
          "Principal cells mediate ADH-regulated water reabsorption and aldosterone-driven sodium/potassium exchange. Intercalated cells regulate acid-base balance by secreting H⁺ ions (Type A) or HCO₃⁻ (Type B).",
      },
      {
        name: "Mesangial Cells",
        description:
          "Contractile pericyte-like cells located between and around glomerular capillary loops, embedded in their own mesangial matrix. They are accessible to circulating substances in the glomerular filtrate.",
        function:
          "Regulate glomerular filtration rate by contracting or relaxing to adjust capillary surface area, produce extracellular matrix, and phagocytose immune complexes trapped in the glomerular basement membrane.",
      },
    ],
    mechanism: [
      {
        step: 1,
        title: "Glomerular Filtration",
        description:
          "Blood enters the glomerulus via the afferent arteriole at high hydrostatic pressure (~55 mmHg). Plasma is filtered across the fenestrated endothelium, glomerular basement membrane, and podocyte slit diaphragms into Bowman's capsule, producing protein-free filtrate at ~125 mL/min (GFR).",
      },
      {
        step: 2,
        title: "Proximal Tubular Reabsorption",
        description:
          "The proximal convoluted tubule reclaims ~65% of filtered Na⁺, Cl⁻, K⁺, water, all filtered glucose and amino acids, and ~80–90% of bicarbonate. Reabsorption is driven primarily by basolateral Na⁺/K⁺-ATPase, with water following osmotically.",
      },
      {
        step: 3,
        title: "Loop of Henle Countercurrent Multiplication",
        description:
          "The descending thin limb is permeable to water but not solutes, concentrating tubular fluid as it descends into the hypertonic medulla. The thick ascending limb actively pumps NaCl into the interstitium without water, diluting the tubular fluid and building the medullary gradient.",
      },
      {
        step: 4,
        title: "Distal Tubule Secretion and Fine-Tuning",
        description:
          "The distal convoluted tubule performs aldosterone-sensitive Na⁺ reabsorption and K⁺ secretion via ENaC and ROMK channels. Parathyroid hormone promotes Ca²⁺ reabsorption here, and additional H⁺ secretion fine-tunes acid-base balance.",
      },
      {
        step: 5,
        title: "Collecting Duct Concentration",
        description:
          "Antidiuretic hormone (ADH/vasopressin) triggers insertion of aquaporin-2 channels into collecting duct principal cells, allowing water to follow the medullary osmotic gradient. In the absence of ADH, the collecting duct remains impermeable and dilute urine is produced.",
      },
      {
        step: 6,
        title: "Urine Formation and Drainage",
        description:
          "The final concentrated (or dilute) urine exits through the papillary ducts at the renal papilla tips into the minor calyces, flows into the major calyces and renal pelvis, and is propelled by peristalsis through the ureter to the urinary bladder for storage and eventual micturition.",
      },
    ],
  },
  "kidneys",
  "renal",
);

// ===== 4. BRAIN ==============================================================

register(
  {
    organName: "Brain",
    overview:
      "The brain is the central organ of the nervous system, weighing approximately 1.4 kg and containing ~86 billion neurons interconnected by ~150 trillion synapses. Encased within the cranium and wrapped in three meningeal layers, it integrates sensory information, coordinates voluntary and involuntary actions, and is the seat of cognition, emotion, and consciousness.",
    layers: [
      {
        name: "Dura Mater",
        depth: 0.0,
        color: "#BDC3C7",
        opacity: 0.35,
        description:
          "The outermost, thickest meningeal layer composed of dense irregular connective tissue. Its two layers (periosteal and meningeal) enclose dural venous sinuses that drain cerebral blood, and its folds (falx cerebri, tentorium cerebelli) partition the cranial cavity.",
      },
      {
        name: "Arachnoid Mater",
        depth: 0.12,
        color: "#D5D8DC",
        opacity: 0.25,
        description:
          "A delicate, avascular membrane deep to the dura that bridges over sulci and fissures. The subarachnoid space beneath it contains cerebrospinal fluid (CSF) and the major cerebral arteries and veins.",
      },
      {
        name: "Pia Mater",
        depth: 0.22,
        color: "#F5B7B1",
        opacity: 0.3,
        description:
          "The innermost meningeal layer, a thin vascular membrane that intimately adheres to every contour of the brain surface, following it into sulci and fissures. It carries small blood vessels that penetrate into brain tissue.",
      },
      {
        name: "Gray Matter (Cerebral Cortex)",
        depth: 0.45,
        color: "#A6ACAF",
        opacity: 0.85,
        description:
          "The 2–4 mm thick outer layer containing neuronal cell bodies, dendrites, unmyelinated axons, synapses, and glial cells organized into six histological layers (I–VI). It is responsible for higher-order processing including perception, reasoning, and voluntary movement.",
      },
      {
        name: "White Matter",
        depth: 0.75,
        color: "#F7F9F9",
        opacity: 0.7,
        description:
          "Deep tissue composed primarily of myelinated axon bundles (tracts and fasciculi) that interconnect cortical regions (association fibers), hemispheres (commissural fibers like the corpus callosum), and the cortex with subcortical structures (projection fibers).",
      },
      {
        name: "Deep Nuclei and Ventricles",
        depth: 1.0,
        color: "#85929E",
        opacity: 0.6,
        description:
          "Subcortical gray matter structures including the basal ganglia (caudate, putamen, globus pallidus), thalamus, and hypothalamus, surrounding the lateral and third ventricles that produce and circulate cerebrospinal fluid.",
      },
    ],
    cells: [
      {
        name: "Neurons",
        description:
          "Electrically excitable cells with a soma, branching dendrites, and a single axon that can extend up to 1 meter. They communicate via electrochemical signals (action potentials) across synapses using neurotransmitters.",
        function:
          "Process and transmit information throughout the nervous system; specialized subtypes include pyramidal neurons (excitatory cortical output), interneurons (local inhibitory circuits), and motor neurons (voluntary movement commands).",
      },
      {
        name: "Astrocytes",
        description:
          "Star-shaped glial cells with numerous fine processes that contact both neuronal synapses and blood vessel walls. They are the most abundant glial cell type in the brain.",
        function:
          "Maintain the blood-brain barrier, regulate extracellular ion (K⁺) and neurotransmitter (glutamate) concentrations, provide metabolic support to neurons via the astrocyte-neuron lactate shuttle, and modulate synaptic transmission as part of the tripartite synapse.",
      },
      {
        name: "Oligodendrocytes",
        description:
          "Glial cells with fewer, broader processes than astrocytes, each capable of myelinating segments of up to 50 different axons simultaneously in the central nervous system.",
        function:
          "Produce myelin sheaths that insulate CNS axons, dramatically increasing action potential conduction velocity (up to 150 m/s via saltatory conduction) and reducing metabolic energy requirements.",
      },
      {
        name: "Microglia",
        description:
          "Small, ramified immune cells of mesodermal (yolk sac) origin that continuously survey the brain parenchyma with motile processes. They are the resident macrophages of the central nervous system.",
        function:
          "Serve as the primary immune defense in the CNS: phagocytose pathogens, clear cellular debris, prune excess synapses during development, and release cytokines to orchestrate neuroinflammatory responses.",
      },
      {
        name: "Ependymal Cells",
        description:
          "Ciliated columnar epithelial cells that line the ventricles of the brain and the central canal of the spinal cord. Their apical surfaces bear motile cilia and microvilli.",
        function:
          "Circulate cerebrospinal fluid through coordinated ciliary beating, contribute to CSF composition through selective secretion and absorption, and in some regions (subventricular zone) serve as neural stem cells.",
      },
    ],
    mechanism: [
      {
        step: 1,
        title: "Stimulus Reception",
        description:
          "Specialized sensory receptors (mechanoreceptors, photoreceptors, chemoreceptors, thermoreceptors, nociceptors) detect environmental or internal stimuli and transduce them into graded receptor potentials proportional to stimulus intensity.",
      },
      {
        step: 2,
        title: "Afferent Signal Transmission",
        description:
          "When receptor potentials reach threshold, sensory (afferent) neurons generate action potentials that propagate along myelinated axons via saltatory conduction toward the central nervous system through cranial or spinal nerves.",
      },
      {
        step: 3,
        title: "Sensory Processing and Relay",
        description:
          "Afferent signals reach the thalamus (the brain's relay station) where they are processed and routed to the appropriate primary sensory cortex—somatosensory, visual, auditory, or gustatory—for conscious perception.",
      },
      {
        step: 4,
        title: "Cortical Integration",
        description:
          "Association cortices integrate sensory information with memory, emotion (via the limbic system), and executive functions (prefrontal cortex). Interneurons form complex circuits that compare, contrast, and contextualize inputs to produce a coherent representation and formulate a response.",
      },
      {
        step: 5,
        title: "Efferent Signal Generation",
        description:
          "The primary motor cortex generates descending motor commands via upper motor neurons whose axons travel through the corticospinal tract. The basal ganglia and cerebellum modulate these signals to ensure smooth, accurate, and properly timed movements.",
      },
      {
        step: 6,
        title: "Motor Response Execution",
        description:
          "Lower motor neurons in the spinal cord anterior horn receive upper motor neuron input and transmit action potentials through peripheral nerves to skeletal muscle fibers, causing contraction at the neuromuscular junction via acetylcholine-mediated depolarization.",
      },
      {
        step: 7,
        title: "Feedback and Modulation",
        description:
          "Proprioceptors in muscles, tendons (Golgi tendon organs), and joints send continuous feedback to the cerebellum and somatosensory cortex, enabling real-time error correction, movement refinement, and motor learning through synaptic plasticity.",
      },
    ],
  },
  "cerebrum",
  "cerebral",
);

// ===== 5. STOMACH ============================================================

register(
  {
    organName: "Stomach",
    overview:
      "The stomach is a J-shaped muscular organ of the gastrointestinal tract located in the left upper quadrant of the abdomen. It serves as a temporary reservoir (capacity ~1.5 L) that mechanically churns and chemically digests food using hydrochloric acid (pH 1.5–3.5) and proteolytic enzymes, transforming bolus into semi-liquid chyme over 2–6 hours.",
    layers: [
      {
        name: "Serosa (Visceral Peritoneum)",
        depth: 0.0,
        color: "#F5EEF8",
        opacity: 0.25,
        description:
          "The outermost layer of simple squamous mesothelium over thin connective tissue, continuous with the greater and lesser omentum. It provides a smooth, lubricated surface that minimizes friction with adjacent abdominal organs.",
      },
      {
        name: "Muscularis Externa",
        depth: 0.25,
        color: "#C0392B",
        opacity: 0.8,
        description:
          "A uniquely three-layered smooth muscle coat (outer longitudinal, middle circular, inner oblique) that generates powerful peristaltic contractions and mechanical churning. The middle circular layer thickens at the pylorus to form the pyloric sphincter.",
      },
      {
        name: "Submucosa",
        depth: 0.5,
        color: "#F5B7B1",
        opacity: 0.55,
        description:
          "Dense irregular connective tissue containing the submucosal (Meissner's) nerve plexus, blood vessels, and lymphatics. It provides structural support to the mucosa and regulates glandular secretion and local blood flow.",
      },
      {
        name: "Mucosa",
        depth: 0.75,
        color: "#FADBD8",
        opacity: 0.7,
        description:
          "The innermost layer composed of surface epithelium, lamina propria, and muscularis mucosae. It is thrown into large folds (rugae) that flatten during distension and contains millions of gastric pits leading to gastric glands.",
      },
      {
        name: "Gastric Glands",
        depth: 1.0,
        color: "#E6B0AA",
        opacity: 0.65,
        description:
          "Tubular invaginations at the base of gastric pits containing specialized secretory cells organized into isthmus, neck, and base regions. The glands of the body and fundus produce acid and enzymes, while antral glands secrete mucus and hormones.",
      },
    ],
    cells: [
      {
        name: "Parietal Cells (Oxyntic Cells)",
        description:
          "Large, pyramidal eosinophilic cells found primarily in the body and fundus of the stomach, characterized by an extensive intracellular canalicular system and abundant mitochondria (up to 40% of cell volume).",
        function:
          "Secrete hydrochloric acid (HCl) via the H⁺/K⁺-ATPase proton pump, acidifying the gastric lumen to pH 1.5–2.0 for protein denaturation and pathogen destruction. They also secrete intrinsic factor essential for vitamin B12 absorption in the ileum.",
      },
      {
        name: "Chief Cells (Zymogenic Cells)",
        description:
          "Basophilic columnar cells concentrated in the basal regions of gastric glands in the body and fundus, with extensive rough endoplasmic reticulum and prominent zymogen granules at their apical surfaces.",
        function:
          "Synthesize and secrete pepsinogen, the inactive zymogen precursor of pepsin. In the acidic gastric lumen (pH < 3), pepsinogen undergoes autocatalytic cleavage to produce pepsin, a potent protease that cleaves dietary proteins at hydrophobic amino acids.",
      },
      {
        name: "G Cells (Gastrin-Producing Cells)",
        description:
          "Enteroendocrine cells located primarily in the gastric antrum and pylorus. They are open-type endocrine cells with apical microvilli that sense luminal contents and basal secretory granules.",
        function:
          "Release gastrin into the bloodstream in response to amino acids, vagal stimulation, and gastric distension. Gastrin stimulates parietal cell acid secretion, chief cell enzyme release, and promotes gastric mucosal growth.",
      },
      {
        name: "Mucous Neck Cells and Surface Mucous Cells",
        description:
          "Surface mucous cells are tall columnar cells with apical mucin granules covering the entire gastric epithelium. Mucous neck cells are smaller, located in the neck region of gastric glands, and produce a different, soluble mucin.",
        function:
          "Surface mucous cells secrete a thick, alkaline, gel-forming mucus layer (1–3 mm) that coats the gastric epithelium, creating a pH gradient from ~1–2 at the lumen to ~7 at the cell surface, protecting against autodigestion.",
      },
      {
        name: "Enterochromaffin-like (ECL) Cells",
        description:
          "Endocrine cells scattered throughout the gastric body and fundus glands, located close to parietal cells. They store and release histamine from basal granules.",
        function:
          "Release histamine in response to gastrin and acetylcholine, which acts in a paracrine fashion on parietal cell H2 receptors to potently stimulate HCl secretion, amplifying the acid secretory response.",
      },
    ],
    mechanism: [
      {
        step: 1,
        title: "Food Entry and Receptive Relaxation",
        description:
          "The bolus enters the stomach through the lower esophageal sphincter (cardiac sphincter). The fundus and body undergo vagally-mediated receptive relaxation (accommodation reflex), expanding without a significant increase in intraluminal pressure to accommodate the meal.",
      },
      {
        step: 2,
        title: "Hydrochloric Acid Secretion",
        description:
          "Parietal cells are stimulated by three convergent signals—acetylcholine (vagus nerve), gastrin (G cells), and histamine (ECL cells)—activating the H⁺/K⁺-ATPase proton pump to secrete HCl into the gastric lumen, dropping pH to 1.5–2.0.",
      },
      {
        step: 3,
        title: "Pepsin Activation and Protein Digestion",
        description:
          "Chief cells release pepsinogen granules into the acidic lumen, where HCl catalyzes its cleavage to active pepsin. Pepsin is an endopeptidase optimally active at pH 1.5–2.5 that hydrolyzes peptide bonds, fragmenting polypeptides into smaller peptides.",
      },
      {
        step: 4,
        title: "Mechanical Churning and Mixing",
        description:
          "The three-layered muscularis externa generates powerful peristaltic waves (~3 contractions per minute) that originate in the body and intensify toward the antrum, mechanically breaking food particles and mixing them with gastric secretions.",
      },
      {
        step: 5,
        title: "Chyme Formation",
        description:
          "The combined action of acid denaturation, enzymatic proteolysis, and mechanical trituration progressively converts the solid bolus into chyme—an acidic, semi-liquid mixture of partially digested food, gastric juices, and water.",
      },
      {
        step: 6,
        title: "Pyloric Release (Gastric Emptying)",
        description:
          "The pyloric sphincter regulates controlled, intermittent release of small chyme boluses (~1–3 mL) into the duodenum. Gastric emptying rate is modulated by duodenal feedback mechanisms including enterogastric reflex, secretin, and cholecystokinin, which slow emptying in response to acid, fat, or hyperosmotic chyme.",
      },
    ],
  },
  "gastric",
);

// ===== 6. LIVER ==============================================================

register(
  {
    organName: "Liver",
    overview:
      "The liver is the largest internal organ (~1.5 kg), located in the right upper quadrant of the abdomen beneath the diaphragm. It receives a dual blood supply: ~75% from the portal vein (nutrient-rich, deoxygenated blood from the GI tract) and ~25% from the hepatic artery (oxygenated blood). It performs over 500 metabolic functions including detoxification, protein synthesis, bile production, and glycogen storage.",
    layers: [
      {
        name: "Glisson's Capsule",
        depth: 0.0,
        color: "#F0E6D2",
        opacity: 0.3,
        description:
          "A thin but tough fibroelastic connective tissue capsule (tunica fibrosa) that envelops the entire liver surface and is covered by visceral peritoneum (except at the bare area). Extensions of the capsule penetrate the liver parenchyma at the porta hepatis, providing an internal fibrous scaffold.",
      },
      {
        name: "Hepatic Lobules",
        depth: 0.25,
        color: "#8B4513",
        opacity: 0.85,
        description:
          "The classic structural units of the liver, hexagonal in cross-section (~1–2 mm diameter), each consisting of hepatocyte plates radiating from a central vein toward the periphery. Approximately 1 million lobules form the bulk of liver parenchyma.",
      },
      {
        name: "Hepatic Sinusoids",
        depth: 0.5,
        color: "#922B21",
        opacity: 0.7,
        description:
          "Specialized low-pressure, fenestrated capillaries (6–7 µm fenestrae without diaphragms) that run between hepatocyte plates. Mixed portal vein and hepatic artery blood percolates through them toward the central vein, allowing intimate contact between blood and hepatocytes.",
      },
      {
        name: "Portal Triads (Portal Tracts)",
        depth: 0.7,
        color: "#D4AC0D",
        opacity: 0.6,
        description:
          "Connective tissue areas at the corners of hepatic lobules containing three structures: a branch of the hepatic artery, a branch of the portal vein, and a bile ductule (interlobular bile duct). Lymphatic vessels and vagal nerve fibers are also present.",
      },
      {
        name: "Central Veins and Hepatic Venous System",
        depth: 0.9,
        color: "#5B2C6F",
        opacity: 0.55,
        description:
          "Thin-walled vessels at the center of each lobule that receive drained sinusoidal blood. Central veins converge into sublobular (collecting) veins, which merge into the three major hepatic veins that empty into the inferior vena cava.",
      },
      {
        name: "Space of Disse (Perisinusoidal Space)",
        depth: 1.0,
        color: "#FDEBD0",
        opacity: 0.4,
        description:
          "A narrow extravascular space between sinusoidal endothelial cells and hepatocyte microvilli. Plasma filtrate pools here, facilitating nutrient and metabolite exchange and housing hepatic stellate cells that store vitamin A.",
      },
    ],
    cells: [
      {
        name: "Hepatocytes",
        description:
          "Large, polygonal epithelial cells (~20–30 µm) with abundant organelles including extensive smooth and rough ER, multiple Golgi complexes, numerous mitochondria (~1000 per cell), peroxisomes, and glycogen granules. They constitute ~60% of liver cells and ~80% of liver volume.",
        function:
          "Execute the vast majority of the liver's metabolic functions: synthesize plasma proteins (albumin, clotting factors), metabolize carbohydrates (gluconeogenesis, glycogenolysis), process lipids (lipoprotein assembly, cholesterol synthesis), conjugate and excrete bilirubin, detoxify xenobiotics via cytochrome P450 enzymes, and secrete bile (~1 L/day) into bile canaliculi.",
      },
      {
        name: "Kupffer Cells",
        description:
          "Large, stellate-shaped resident macrophages anchored within the sinusoidal lumen, derived from circulating monocytes. They constitute the largest population of tissue-resident macrophages in the body.",
        function:
          "Phagocytose bacteria, endotoxins, immune complexes, senescent red blood cells, and particulate debris from portal blood. They play a central role in innate immunity and produce cytokines (TNF-α, IL-6) that modulate hepatic acute-phase responses.",
      },
      {
        name: "Hepatic Stellate Cells (Ito Cells)",
        description:
          "Perisinusoidal cells located in the Space of Disse with long cytoplasmic processes that embrace sinusoidal endothelial cells. In their quiescent state they store 50–80% of the body's vitamin A (retinol) as retinyl ester lipid droplets.",
        function:
          "Regulate sinusoidal blood flow through contractile activity. Upon liver injury, they activate (transdifferentiate) into myofibroblast-like cells that produce excessive collagen and extracellular matrix, driving hepatic fibrosis and cirrhosis.",
      },
      {
        name: "Cholangiocytes (Biliary Epithelial Cells)",
        description:
          "Cuboidal to columnar epithelial cells lining the intrahepatic and extrahepatic bile ducts. They possess primary cilia that act as mechanosensors for bile flow and are interconnected by tight junctions.",
        function:
          "Modify bile composition through hormone-regulated secretion of bicarbonate and water (stimulated by secretin), and reabsorption of glucose and amino acids. They form the biliary tree that channels hepatocyte-produced bile toward the gallbladder and duodenum.",
      },
      {
        name: "Liver Sinusoidal Endothelial Cells (LSECs)",
        description:
          "Highly specialized endothelial cells characterized by open fenestrae organized in sieve plates and the absence of a basement membrane. They line the hepatic sinusoids and represent one of the highest-capacity scavenger cell systems in the body.",
        function:
          "Act as a selective filter between blood and hepatocytes, allowing plasma but not blood cells to access the Space of Disse. They clear circulating waste macromolecules (hyaluronic acid, collagen fragments) via receptor-mediated endocytosis.",
      },
    ],
    mechanism: [
      {
        step: 1,
        title: "Dual Blood Intake",
        description:
          "The liver receives ~1.5 L of blood per minute: nutrient-rich but deoxygenated portal venous blood from the gastrointestinal tract, spleen, and pancreas via the portal vein, and oxygenated blood from the hepatic artery. Both sources mix at the portal triad and enter the hepatic sinusoids.",
      },
      {
        step: 2,
        title: "Sinusoidal Filtration",
        description:
          "Mixed blood percolates slowly through the sinusoidal channels toward the central vein. Fenestrated LSECs allow plasma to filter into the Space of Disse, where hepatocyte microvilli directly access nutrients, hormones, and xenobiotics. Kupffer cells patrol the sinusoidal lumen, clearing pathogens and debris.",
      },
      {
        step: 3,
        title: "Hepatic Detoxification",
        description:
          "Hepatocytes take up lipophilic toxins, drugs, and endogenous waste products. Phase I reactions (cytochrome P450 oxidation, reduction, hydrolysis) introduce reactive groups, and Phase II reactions (conjugation with glucuronic acid, sulfate, glutathione, or amino acids) render them water-soluble for excretion via bile or urine.",
      },
      {
        step: 4,
        title: "Bile Production and Secretion",
        description:
          "Hepatocytes synthesize bile acids from cholesterol, conjugate them with glycine or taurine, and secrete bile (~600–1000 mL/day) into bile canaliculi between adjacent hepatocytes. Bile flows counter to blood—from the central lobule outward toward portal triad bile ductules, carrying bilirubin, cholesterol, phospholipids, and xenobiotic conjugates.",
      },
      {
        step: 5,
        title: "Nutrient Processing and Storage",
        description:
          "Hepatocytes process absorbed nutrients: glucose is polymerized into glycogen or converted to fatty acids; amino acids are deaminated (producing urea from ammonia via the urea cycle) and used for plasma protein synthesis (albumin at ~12 g/day, coagulation factors); fatty acids are oxidized or re-esterified into triglycerides and packaged into VLDL lipoproteins.",
      },
      {
        step: 6,
        title: "Protein Synthesis and Secretion",
        description:
          "Hepatocytes are the body's primary protein factory, producing albumin (maintaining plasma oncotic pressure), fibrinogen and clotting factors (II, V, VII, IX, X), complement proteins, transport proteins (transferrin, ceruloplasmin), and acute-phase reactants (CRP, serum amyloid A).",
      },
      {
        step: 7,
        title: "Export to Systemic Circulation",
        description:
          "Processed blood drains into the central veins, converges into hepatic veins, and enters the inferior vena cava for return to systemic circulation. Metabolic products—glucose, lipoproteins, plasma proteins, urea—are delivered to target organs. Bile flows via the common hepatic duct to the gallbladder for concentration or directly into the duodenum.",
      },
    ],
  },
  "hepatic",
);

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * List of organ names that have inspection data available.
 */
export const INSPECTABLE_ORGANS: string[] = [
  "Heart",
  "Lung",
  "Kidney",
  "Brain",
  "Stomach",
  "Liver",
];

const FALLBACK_KEYWORDS: [RegExp, string][] = [
  [/\bheart\b|\bventricle\b|\batrium\b|\bmyocard|\bpericard/, "heart"],
  [/\blung\b|\bbronch|\bpulmonary lobe/, "lung"],
  [/\bkidney\b|\brenal\b/, "kidney"],
  [/\bbrain\b|\bcerebr|\bcerebell|\bbrainstem|\bhippocamp|\bthalam/, "brain"],
  [/\bstomach\b|\bgastric\b/, "stomach"],
  [/\bliver\b|\bhepatic\b/, "liver"],
];

function resolveInspection(organName: string): OrganInspection | null {
  const key = organName.toLowerCase().trim();
  if (ORGAN_DATA[key]) return ORGAN_DATA[key];
  for (const [pattern, target] of FALLBACK_KEYWORDS) {
    if (pattern.test(key)) return ORGAN_DATA[target] ?? null;
  }
  return null;
}

/**
 * Retrieve detailed inspection data for a given organ.
 * Matching is case-insensitive and supports common aliases
 * (e.g., "right lung", "lungs", "hepatic", "renal").
 *
 * @param organName - The name of the organ to inspect.
 * @returns The OrganInspection data, or null if no data is available.
 */
export function getOrganInspection(organName: string): OrganInspection | null {
  return resolveInspection(organName);
}

/**
 * Check whether detailed inspection data is available for a given organ name.
 * Matching is case-insensitive.
 *
 * @param organName - The name of the organ to check.
 * @returns true if inspection data exists for the given organ name.
 */
export function hasInspection(organName: string): boolean {
  return resolveInspection(organName) !== null;
}

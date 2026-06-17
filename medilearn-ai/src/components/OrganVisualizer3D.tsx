/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { 
  Heart, 
  Activity, 
  Sparkles, 
  RotateCw, 
  Zap, 
  Info,
  Sliders,
  ShieldCheck,
  Eye,
  Calendar,
  AlertTriangle
} from 'lucide-react';

interface OrganVisualizer3DProps {
  organ: 'heart' | 'kidney' | 'lung' | 'brain' | 'liver' | 'stomach' | 'general';
  diseaseName: string;
  dangerScore: number;
}

const ORGAN_METADATA = {
  heart: {
    title: 'Anatomical Cardiovascular System (Heart)',
    description: 'The primary double-pump muscular driver of the human body. Regulates oxygenated perfusion across all systemic vessels.',
    functionality: 'Beating rhythm represents active cardiac cycles. Glow overlays highlight active microvascular inflation areas.',
    vitalityLabel: 'Heart Beating Rate (BPM)',
    defaultRate: 72,
    facts: [
      'Pumps roughly 7,200 liters of blood daily through systemic structures.',
      'Slight sinus-beat acceleration represents autonomic physiological response.'
    ]
  },
  lung: {
    title: 'Dual-Lobe Pulmonary Vent System (Lungs)',
    description: 'Bilateral respiratory exchange apparatus responsible for gas diffusion, carbon removal, and arterial oxygenation level support.',
    functionality: 'Interactive dual bellows expansion animation. Heatmap regions project alveolar dilation or fluid congestion hotspots.',
    vitalityLabel: 'Respiratory Expansion Rate',
    defaultRate: 16,
    facts: [
      'The human lungs contain around 300 million delicate alveoli for gas transmission.',
      'Expansion states scale dynamically based on biological capacity guidelines.'
    ]
  },
  brain: {
    title: 'Cerebral Synaptic Neural Core (Brain)',
    description: 'The master biocomputer controlling cognitive processes, autonomic reflexes, and cortical motor control circuits.',
    functionality: 'Procedural dual-hemisphere layout with neural spark particle system showing electrochemical synapse firings.',
    vitalityLabel: 'Neural Action Potential Rate',
    defaultRate: 60,
    facts: [
      'Processes millions of simultaneous electrical action potentials per second.',
      'Active particle pathways represent active signals in cortex and cerebellum.'
    ]
  },
  kidney: {
    title: 'Renal Nephron Filtration Matrix (Kidney)',
    description: 'The primary biochemical blood purification and fluid retention filter. Regulates electrolytes, blood pressure, and toxins.',
    functionality: 'Curved nephric bean-shape model illustrating urea/salt clearance flow with dual arterial inlet/outlet visualization streams.',
    vitalityLabel: 'Glomerular Filtration Rate (GFR)',
    defaultRate: 90,
    facts: [
      'Filters the entire blood supply roughly 40 times per 24-hour cycle.',
      'Flowing biometabolite particles display active waste extraction metrics.'
    ]
  },
  liver: {
    title: 'Hepatic Metabolic Processing Lab (Liver)',
    description: 'The heavy biochemical synthesis, detoxification, glycogen storage, and bile generation center supporting systemic metabolism.',
    functionality: 'Asymmetrical dual-lobe wedge layout with radiating vascular mesh representing high hepatic metabolic activities.',
    vitalityLabel: 'Metabolic Activity Factor',
    defaultRate: 45,
    facts: [
      'Synthesizes essential systemic proteins and filters toxic bypass agents.',
      'High-energy particle fields signify active enzyme metabolism cycles.'
    ]
  },
  stomach: {
    title: 'Gastrointestinal Acidic Chamber (Stomach)',
    description: 'Highly acidic digestive breakdown vessel initiating protein denaturation and safe chemical preparation of food.',
    functionality: 'J-shaped muscular conduit enclosing a glowing green biome-fluid core to display active chemical synthesis.',
    vitalityLabel: 'Digestive Motility Index',
    defaultRate: 30,
    facts: [
      'Utilizes concentrated hydrochloric acid to break organic peptide chains.',
      'Gentle peristaltic waving animation indicates active digestion.'
    ]
  },
  general: {
    title: 'Systemic Double-Helix Genetic Matrix',
    description: 'Multi-system physiological architecture represented via a rotating molecular DNA structural framework.',
    functionality: 'Elegant 3-axial double-helix chain bound together by glowing organic nucleobase bridge indicators.',
    vitalityLabel: 'Genetic Rotation Frequency',
    defaultRate: 40,
    facts: [
      'Represents cellular configuration vectors active across all organ groups.',
      'Helix coils indicate balanced systemic homeostasis indexes.'
    ]
  }
};

const getProgressionNotes = (organ: string, year: number, diseaseName: string) => {
  const notes: Record<string, Array<{ year: number; title: string; desc: string }>> = {
    heart: [
      { year: 0, title: "Baseline / Reversible Strain", desc: `Mild blood vessel pressure with normal sinus-beat rhythm. Managing stress, sodium, and medications can fully restore cardiovascular balance for ${diseaseName}.` },
      { year: 1, title: "Initial Artery Hardening", desc: "Minor arterial wall stiffness begins. Compensating for high resistant pressure causes slight cardiac workload creep." },
      { year: 2, title: "Left Ventricle Hypertrophy", desc: "Heart muscle cells stretch and thicken to sustain pumping pressure. Early microvascular resistance begins." },
      { year: 3, title: "Myocardial Fibrosis", desc: "Scar tissues develop in heart chambers, reducing flexibility and arterial perfusion. Cardiac risk doubles." },
      { year: 4, title: "Severe Diastolic Dysfunction", desc: "Ventricles fail to relax properly. Heart beating becomes heavy, strained, and occasionally irregular." },
      { year: 5, title: "Congestive Distress / Heart Failure", desc: "Cardiac muscles are exhausted. Critical coronary supply blockade risk is extremely elevated. Inevitable emergency intervention stage." }
    ],
    lung: [
      { year: 0, title: "Healthy Dilation / Mild Irritation", desc: `Alveoli expand with good tidal volume. Bronchial tubes have tiny inflammatory hotspots of ${diseaseName} that recover easily.` },
      { year: 1, title: "Compromised Airway Clearance", desc: "Mucus membranes thicken. Alveolar sacs start losing elasticity, filtering oxygen mildly slower." },
      { year: 2, title: "Chronic Airways Restructure", desc: "Small bronchioles begin forming initial fibrotic scars. Respiratory rate starts rising to compensate." },
      { year: 3, title: "Substantial Alveolar Loss", desc: "Dozens of air sacs collapse or scar permanently, severely limiting oxygen diffusion to the blood." },
      { year: 4, title: "Pulmonary Hypertension", desc: "Scarred lung tissues compress pulmonary blood vessels, forcing the heart to strain to pump blood through lungs." },
      { year: 5, title: "Chronic Pulmonary Hypoxia", desc: "Lungs can scarcely expand. Severe shortness of breath even at rest. Oxygen therapy or hospital admission is chronically required." }
    ],
    brain: [
      { year: 0, title: "Synaptic Balance / Cognitive Baseline", desc: `Electrical signal discharges are swift and uniform. Homeopathic circulation keeps the brain tissues alert under early ${diseaseName}.` },
      { year: 1, title: "Microvascular Sluggishness", desc: "Tiny capillaries serving the cerebral cortex face mild pressure drops. Early transient fatigue sparks." },
      { year: 2, title: "Subclinical Brain Matter Stress", desc: "Persistent inflammation slows down synapse transmitter rates. Occasional brain fog or memory slips." },
      { year: 3, title: "Ischemic Lacunes Creation", desc: "Capillaries suffer micro-blockages, causing tiny pockets of silent tissue cell death. Synaptic signals are broken." },
      { year: 4, title: "Macroscopic Structural Deficit", desc: "Permanent loss of neurons in critical operational segments. Cognitive processing speed decreases by 30%." },
      { year: 5, title: "Severe Vascular Compromise / Stroke Crisis", desc: "High stroke risk or chronic brain cell oxygen-starvation. Vital autonomic reflexes become fragile and unsafe." }
    ],
    kidney: [
      { year: 0, title: "Baseline Filtration (GFR > 90)", desc: `Trillions of nephrons filter toxic urea and balance bodily fluids with high efficiency despite initial markers of ${diseaseName}.` },
      { year: 1, title: "Nephron Over-filtration Stress", desc: "Surviving nephrons expand in size to filter the workload, causing slight cellular stress and protein leakage." },
      { year: 2, title: "Glomerulosclerosis (GFR: 60-89)", desc: "Mild chronic kidney disease (Stage 2). Fibrous scar tissue starts hardening the delicate filtration heads." },
      { year: 3, title: "Significant Renal Strain (GFR: 45-59)", desc: "Moderate kidney damage (Stage 3). Toxin concentrations in blood slowly accumulate. High uric or sodium retention." },
      { year: 4, title: "Severe Uremic Loading (GFR: 15-29)", desc: "Severe kidney failure (Stage 4). Water retains in feet, hemoglobin production drops, resulting in severe anemia." },
      { year: 5, title: "End-Stage Renal Disease (GFR < 15)", desc: "Stage 5 Kidney Failure. Nephrons are completely scarred. Daily dialysis or immediate kidney transplant is required to sustain life." }
    ],
    liver: [
      { year: 0, title: "Baseline Hepatic Processing", desc: `Liver lobes synthesize proteins and cleanse chemical bypasses seamlessly. Minimal toxic fatty accumulation under ${diseaseName}.` },
      { year: 1, title: "Steatohepatitis / Fatty Load", desc: "Excess lipids and toxic deposits populate the outer hepatic shell. Gentle subclinical cell swelling." },
      { year: 2, title: "Early Periportal Fibrosis", desc: "Chronic low-grade inflammation triggers initial fibers production. Liver density shifts slightly." },
      { year: 3, title: "Bridging Fibrosis / Dense Scarring", desc: "Sizable bands of scar tissues link liver segments, obstructing portal blood flowing speed." },
      { year: 4, title: "Portal Hypertension", desc: "Bloated scar tissues throttle liver vessels. Blood backs up into gastric tracts, creating high bleeding risks." },
      { year: 5, title: "Decompensated Cirrhosis", desc: "End-stage liver failure. Extremely high toxic ammonia builds up in blood, causing yellow-tint jaundice, brain confusion, or ascites fluid buildup." }
    ],
    stomach: [
      { year: 0, title: "Intact Muscular Wall / Protected Acid", desc: `Gastric lining completely shields muscles against raw digestive acids. Fluid motility is smooth and rhythmic under early ${diseaseName}.` },
      { year: 1, title: "Gastric Lining Erosion", desc: "Protective mucous coating thins out under chronic irritants or stress, exposing raw stomach cells." },
      { year: 2, title: "Superficial Peptic Lesions", desc: "Acids etch small open scrapes in the stomach wall, resulting in heartburn, sour belching, or burning sensations." },
      { year: 3, title: "Chronic Deep Ulceration", desc: "Ulcer pits bore deeper into muscle layers. Stomach motility contractions are rigid, painful, and irregular." },
      { year: 4, title: "Gastric Stenosis / Wall Fibrosis", desc: "Repeated healing creates thick scar tissue, narrowing pyloric passage gates. Severe bloating, vomiting or nutritional loss." },
      { year: 5, title: "Perforated Wall Crisis", desc: "Critical emergency. The ulcer tears completely through the stomach wall, allowing toxic digestive acid to leak into abdominal cavities." }
    ],
    general: [
      { year: 0, title: "Homeostatic Baseline", desc: `Genetic helix bounds rotate in perfect synchrony, maintaining balanced cell mitosis and replication cycles.` },
      { year: 1, title: "Epigenetic Strain", desc: "Environmental stressors or sustained disease vectors cause early cellular fatigue and oxidative stress." },
      { year: 2, title: "Accelerated Cellular Aging", desc: "DNA telomeres shorten prematurely as tissues work double-time to repair localized disease injuries." },
      { year: 3, title: "Sustained Inflammatory Shift", desc: "Pro-inflammatory markers populate systemic streams, leading to chronic oxidative load on vital walls." },
      { year: 4, title: "Replication Mismatching", desc: "Cell repair loops make structural replication errors due to persistent chemical duress, accelerating degradation." },
      { year: 5, title: "Systemic Senescence / Fibrosis", desc: "Global cellular exhaustion. Inability to regenerate damaged tissues. Highly fragile body defense indices." }
    ]
  };

  const selectedNotes = notes[organ] || notes.general;
  return selectedNotes.find(item => item.year === year) || selectedNotes[0];
};

export const OrganVisualizer3D: React.FC<OrganVisualizer3DProps> = ({ 
  organ: initialOrgan, 
  diseaseName, 
  dangerScore 
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [selectedOrgan, setSelectedOrgan] = useState<keyof typeof ORGAN_METADATA>(
    initialOrgan === 'general' ? 'general' : initialOrgan
  );
  const [vitalityRate, setVitalityRate] = useState<number>(ORGAN_METADATA[selectedOrgan]?.defaultRate || 60);
  const [showInfection, setShowInfection] = useState<boolean>(true);
  const [isRotating, setIsRotating] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'visual' | 'anatomy'>('visual');
  const [yearsIgnored, setYearsIgnored] = useState<number>(0);

  // Interactive rotation mouse tracking
  const isMouseDown = useRef(false);
  const previousMousePosition = useRef({ x: 0, y: 0 });
  const organGroupRef = useRef<THREE.Group | null>(null);

  // Synchronize with parent changes
  useEffect(() => {
    if (initialOrgan && initialOrgan !== 'general') {
      setSelectedOrgan(initialOrgan);
      setVitalityRate(ORGAN_METADATA[initialOrgan]?.defaultRate || 60);
    }
  }, [initialOrgan]);

  // Main Three.js setup
  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;

    const canvas = canvasRef.current;
    const container = containerRef.current;

    // 1. Create WebGL Renderer
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);

    // 2. Create Scene & Camera
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 100);
    camera.position.z = 8;

    // 3. Setup Lights (high-quality clinical stage lighting)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.45);
    scene.add(ambientLight);

    const directionalLight1 = new THREE.DirectionalLight(0xffffff, 1.2);
    directionalLight1.position.set(5, 8, 5);
    scene.add(directionalLight1);

    const directionalLight2 = new THREE.DirectionalLight(0xff7c3b, 0.6); // Warm orange rim-light
    directionalLight2.position.set(-5, -3, -5);
    scene.add(directionalLight2);

    const pointLight = new THREE.PointLight(0xff5f1f, 1.5, 12); // Hotspots warning glow light
    pointLight.position.set(0, 0, 1.2);
    scene.add(pointLight);

    // 4. Create Parent Group to accommodate mouse drags
    const mainGroup = new THREE.Group();
    scene.add(mainGroup);
    organGroupRef.current = mainGroup;

    // 5. Build Procedural Organ Geometry
    const organParts: THREE.Object3D[] = [];
    let particlesSystem: THREE.Points | null = null;
    let particlePositions: Float32Array;
    let particleCount = 200;

    // Custom helper for generic organic shape deform
    const deformMesh = (geometry: THREE.BufferGeometry, formula: (x: number, y: number, z: number) => THREE.Vector3) => {
      const position = geometry.attributes.position;
      const vector = new THREE.Vector3();
      for (let i = 0; i < position.count; i++) {
        vector.fromBufferAttribute(position, i);
        const offset = formula(vector.x, vector.y, vector.z);
        position.setXYZ(i, offset.x, offset.y, offset.z);
      }
      geometry.computeVertexNormals();
    };

    // Color Constants (Organic Bio-palette with chronopathic decay support)
    const getDecayedColor = (baseColor: number) => {
      if (yearsIgnored === 0) return baseColor;
      
      const r1 = (baseColor >> 16) & 255;
      const g1 = (baseColor >> 8) & 255;
      const b1 = baseColor & 255;

      // Decaying gray-charcoal necrotic tissues
      const r2 = 64;
      const g2 = 56;
      const b2 = 56;

      const ratio = yearsIgnored / 5; // 0.0 to 1.0
      const r = Math.round(r1 + (r2 - r1) * ratio);
      const g = Math.round(g1 + (g2 - g1) * ratio);
      const b = Math.round(b1 + (b2 - b1) * ratio);

      return (r << 16) + (g << 8) + b;
    };

    const HEART_COLOR = getDecayedColor(0xb91c1c);   // Crimson red
    const LUNG_COLOR = getDecayedColor(0xfc8181);    // Pastel alveolar pink
    const BRAIN_COLOR = getDecayedColor(0xebd5c8);   // Soft beige-pink
    const KIDNEY_COLOR = getDecayedColor(0x581c1c);  // Dark mahogany-red
    const LIVER_COLOR = getDecayedColor(0x7a2828);   // Deep hepatic reddish brown
    const STOMACH_COLOR = getDecayedColor(0xb45309); // Warm orange-brown digest chamber
    const GENETIC_COLOR = getDecayedColor(0xff5f1f); // Active neon orange template

    const organicMaterial = (color: number, roughness = 0.45, metalness = 0.15) => {
      return new THREE.MeshStandardMaterial({
        color,
        roughness,
        metalness,
        bumpScale: 0.05,
        flatShading: false,
      });
    };

    const transparentGlowMaterial = (color: number) => {
      return new THREE.MeshPhongMaterial({
        color,
        transparent: true,
        opacity: 0.25,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide
      });
    };

    // Construct specific models
    if (selectedOrgan === 'heart') {
      // BEATING HEART
      // Main Ventricles
      const ventricleGeo = new THREE.SphereGeometry(1.4, 32, 32);
      deformMesh(ventricleGeo, (x, y, z) => {
        // Taper the heart downward to a soft organic apex
        const taper = Math.max(0.2, 1.0 - (y + 1.4) * 0.25);
        return new THREE.Vector3(x * taper * 1.1, y * 1.25, z * taper * 1.1);
      });
      const ventricleMesh = new THREE.Mesh(ventricleGeo, organicMaterial(HEART_COLOR, 0.4, 0.2));
      mainGroup.add(ventricleMesh);
      organParts.push(ventricleMesh);

      // Superior Aorta Arch Tube
      const aortaPath = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.8, -0.3),
        new THREE.Vector3(0.3, 1.7, -0.4),
        new THREE.Vector3(-0.4, 2.1, -0.3),
        new THREE.Vector3(-1.0, 1.3, -0.2),
      ]);
      const aortaGeo = new THREE.TubeGeometry(aortaPath, 20, 0.35, 12, false);
      const aortaMesh = new THREE.Mesh(aortaGeo, organicMaterial(0x1d4ed8, 0.3, 0.5)); // Blue arterial arc
      mainGroup.add(aortaMesh);

      // Branching Pulmonic Vessels
      const vesselGeo = new THREE.CylinderGeometry(0.18, 0.18, 1.2, 12);
      const vessel1 = new THREE.Mesh(vesselGeo, organicMaterial(0xcd1b1b, 0.2, 0.3));
      vessel1.position.set(-0.6, 1.5, 0.1);
      vessel1.rotation.z = 0.5;
      mainGroup.add(vessel1);

      const vessel2 = vessel1.clone();
      vessel2.position.set(0.6, 1.4, -0.2);
      vessel2.rotation.z = -0.6;
      mainGroup.add(vessel2);

    } else if (selectedOrgan === 'lung') {
      // EXPANDING LUNGS
      // Dual bilateral lung lobes
      const leftLobeGeo = new THREE.SphereGeometry(1.3, 32, 32);
      deformMesh(leftLobeGeo, (x, y, z) => {
        // Flat inside shell, curved outer lobes
        const outerCurve = x < 0 ? 1.3 : 0.8;
        return new THREE.Vector3(x * outerCurve, y * 1.6, z * 0.9);
      });
      const leftLobe = new THREE.Mesh(leftLobeGeo, organicMaterial(LUNG_COLOR, 0.6, 0.1));
      leftLobe.position.set(-1.1, 0, 0);
      leftLobe.rotation.z = 0.18;
      mainGroup.add(leftLobe);
      organParts.push(leftLobe);

      const rightLobeGeo = new THREE.SphereGeometry(1.3, 32, 32);
      deformMesh(rightLobeGeo, (x, y, z) => {
        const outerCurve = x > 0 ? 1.3 : 0.8;
        return new THREE.Vector3(x * outerCurve, y * 1.6, z * 0.9);
      });
      const rightLobe = new THREE.Mesh(rightLobeGeo, organicMaterial(LUNG_COLOR, 0.6, 0.1));
      rightLobe.position.set(1.1, 0, 0);
      rightLobe.rotation.z = -0.18;
      mainGroup.add(rightLobe);
      organParts.push(rightLobe);

      // Trachea Main Air Tube
      const tracheaGeo = new THREE.CylinderGeometry(0.25, 0.22, 2.2, 16);
      const trachea = new THREE.Mesh(tracheaGeo, organicMaterial(0xe2e8f0, 0.2, 0.4));
      trachea.position.set(0, 1.5, -0.3);
      mainGroup.add(trachea);

      // Ribbed cartilages rings on trachea
      for (let j = 0; j < 5; j++) {
        const ringGeo = new THREE.TorusGeometry(0.28, 0.05, 8, 24);
        const ring = new THREE.Mesh(ringGeo, organicMaterial(0xffffff, 0.1, 0.1));
        ring.position.set(0, 0.7 + j * 0.4, -0.3);
        ring.rotation.x = Math.PI / 2;
        mainGroup.add(ring);
      }

    } else if (selectedOrgan === 'brain') {
      // ELECTRICAL SYNAPSE BRAIN
      // Left and Right Cerebral hemispheres
      const leftHGeo = new THREE.SphereGeometry(1.2, 32, 32);
      deformMesh(leftHGeo, (x, y, z) => {
        // Flatten inward boundary, stretch back lobes (occipital)
        const depthFactor = z < 0 ? 1.25 : 1.05;
        return new THREE.Vector3((x - 0.15) * 0.95, y * 0.9, z * depthFactor);
      });
      const leftH = new THREE.Mesh(leftHGeo, organicMaterial(BRAIN_COLOR, 0.5, 0.15));
      leftH.position.set(-0.45, 0.3, 0);
      mainGroup.add(leftH);
      organParts.push(leftH);

      const rightHGeo = new THREE.SphereGeometry(1.2, 32, 32);
      deformMesh(rightHGeo, (x, y, z) => {
        const depthFactor = z < 0 ? 1.25 : 1.05;
        return new THREE.Vector3((x + 0.15) * 0.95, y * 0.9, z * depthFactor);
      });
      const rightH = new THREE.Mesh(rightHGeo, organicMaterial(BRAIN_COLOR, 0.5, 0.15));
      rightH.position.set(0.45, 0.3, 0);
      mainGroup.add(rightH);
      organParts.push(rightH);

      // Cerebellum support structure (base brain)
      const cerebellumGeo = new THREE.SphereGeometry(0.7, 24, 24);
      deformMesh(cerebellumGeo, (x, y, z) => new THREE.Vector3(x * 1.2, y * 0.7, z * 0.95));
      const cerebellum = new THREE.Mesh(cerebellumGeo, organicMaterial(0xc084fc, 0.6, 0.1));
      cerebellum.position.set(0, -0.7, -0.4);
      mainGroup.add(cerebellum);

      // Brainstem pillar
      const stemGeo = new THREE.CylinderGeometry(0.24, 0.18, 1.5, 12);
      const stem = new THREE.Mesh(stemGeo, organicMaterial(0xdaab90, 0.4, 0.1));
      stem.position.set(0, -1.3, -0.2);
      mainGroup.add(stem);

      // Glow particles inside brain (synaptic discharges)
      particleCount = 180;
      const brainParticleGeo = new THREE.BufferGeometry();
      particlePositions = new Float32Array(particleCount * 3);
      for (let p = 0; p < particleCount; p++) {
        // Generate coordinates scattered within cerebral hemisphere envelopes
        const phi = Math.random() * Math.PI * 2;
        const theta = Math.random() * Math.PI;
        const r = (0.2 + Math.random() * 0.75) * 1.1;
        const side = Math.random() > 0.5 ? 0.45 : -0.45;

        particlePositions[p * 3] = r * Math.sin(theta) * Math.cos(phi) + side;
        particlePositions[p * 3 + 1] = r * Math.sin(theta) * Math.sin(phi) * 0.8 + 0.3;
        particlePositions[p * 3 + 2] = r * Math.cos(theta) * 1.1;
      }
      brainParticleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
      
      const brainParticleMat = new THREE.PointsMaterial({
        color: 0x38bdf8,
        size: 0.08,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      particlesSystem = new THREE.Points(brainParticleGeo, brainParticleMat);
      mainGroup.add(particlesSystem);

    } else if (selectedOrgan === 'kidney') {
      // RENAL FILTERING KIDNEYS
      // Double kidney setup
      const makeKidney = (xOffset: number, rotZ: number) => {
        const kidGeo = new THREE.SphereGeometry(1.1, 32, 32);
        deformMesh(kidGeo, (x, y, z) => {
          // Deform into kidney curvature bean profile
          const beanBent = xOffset > 0 ? (x + 0.2) : (x - 0.2);
          const compressHilt = y > -0.2 && y < 0.2 ? 0.65 : 1.0;
          return new THREE.Vector3(beanBent * compressHilt * 0.95, y * 1.45, z * 0.85);
        });
        const kid = new THREE.Mesh(kidGeo, organicMaterial(KIDNEY_COLOR, 0.4, 0.15));
        kid.position.set(xOffset, 0, 0);
        kid.rotation.z = rotZ;
        return kid;
      };

      const leftK = makeKidney(-1.2, 0.25);
      const rightK = makeKidney(1.2, -0.25);
      mainGroup.add(leftK);
      mainGroup.add(rightK);
      organParts.push(leftK, rightK);

      // Central descending vena cava & aorta tube lines
      const aortaVessel = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 4.0, 12), organicMaterial(0xef4444, 0.3, 0.4));
      aortaVessel.position.set(-0.25, -0.2, -0.4);
      mainGroup.add(aortaVessel);

      const venaVessel = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 4.0, 12), organicMaterial(0x3b82f6, 0.3, 0.4));
      venaVessel.position.set(0.25, -0.2, -0.4);
      mainGroup.add(venaVessel);

      // Lateral renal artery connectors
      const rArteryLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.0, 8), organicMaterial(0xef4444, 0.3, 0.4));
      rArteryLeft.position.set(-0.7, -0.1, -0.4);
      rArteryLeft.rotation.z = Math.PI / 2 + 0.15;
      mainGroup.add(rArteryLeft);

      const rArteryRight = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.0, 8), organicMaterial(0x3b82f6, 0.3, 0.4));
      rArteryRight.position.set(0.7, -0.1, -0.4);
      rArteryRight.rotation.z = Math.PI / 2 - 0.15;
      mainGroup.add(rArteryRight);

    } else if (selectedOrgan === 'liver') {
      // HEPATIC SEED METABOLIC LIVER
      // Asymmetric large right lobe wedged layout
      const liverGeo = new THREE.SphereGeometry(1.6, 32, 32);
      deformMesh(liverGeo, (x, y, z) => {
        // Pull downward leftwards and stretch right outwards as a large wedge
        const widthModifier = x < 0 ? 0.75 : 1.35;
        const thicknessMod = z < 0 ? 0.7 : 1.1;
        return new THREE.Vector3(x * widthModifier, (y - x * 0.22) * 0.9, z * thicknessMod);
      });
      const liverMesh = new THREE.Mesh(liverGeo, organicMaterial(LIVER_COLOR, 0.4, 0.25));
      liverMesh.rotation.y = -0.4;
      mainGroup.add(liverMesh);
      organParts.push(liverMesh);

      // Gallbladder cluster underneath (glowing yellowish olive)
      const gbGeo = new THREE.SphereGeometry(0.42, 16, 16);
      deformMesh(gbGeo, (cx, cy, cz) => new THREE.Vector3(cx * 0.8, cy * 1.35, cz * 0.8));
      const gallbladder = new THREE.Mesh(gbGeo, organicMaterial(0x4d7c0f, 0.3, 0.15)); // olive green
      gallbladder.position.set(-0.5, -0.9, 0.6);
      mainGroup.add(gallbladder);

    } else if (selectedOrgan === 'stomach') {
      // DIGESTIVE ACID MOTILITY STOMACH
      // Hollow bent J-shape tube stomach conduit
      const stomachGeo = new THREE.CylinderGeometry(0.85, 0.45, 2.5, 24, 20);
      deformMesh(stomachGeo, (x, y, z) => {
        // Curve along a Y path to form a J-stomach bend
        const bendX = Math.sin((y + 1.25) * 1.1) * 0.75;
        const widthTaper = Math.sin((y + 1.25) * 1.3) * 0.9 + 0.32;
        return new THREE.Vector3(x * widthTaper + bendX, y, z * widthTaper);
      });
      const stomachMesh = new THREE.Mesh(stomachGeo, organicMaterial(STOMACH_COLOR, 0.5, 0.1));
      stomachMesh.rotation.z = -0.3;
      mainGroup.add(stomachMesh);
      organParts.push(stomachMesh);

      // Upper esophagus entrance pipe
      const esophGeo = new THREE.CylinderGeometry(0.3, 0.35, 1.5, 12);
      const esoph = new THREE.Mesh(esophGeo, organicMaterial(0xc084fc, 0.5, 0.1));
      esoph.position.set(0.65, 1.8, -0.15);
      esoph.rotation.z = 0.2;
      mainGroup.add(esoph);

      // Glowing metabolic gastric fluid core (transparent green overlay)
      const acidGeo = new THREE.SphereGeometry(0.9, 20, 20);
      deformMesh(acidGeo, (ax, ay, az) => new THREE.Vector3(ax * 0.95, ay * 1.55, az * 0.75));
      const acidCore = new THREE.Mesh(acidGeo, transparentGlowMaterial(0x84cc16)); // bright lime green
      acidCore.position.set(-0.35, -0.4, 0.1);
      mainGroup.add(acidCore);

    } else {
      // SYSTEMIC GENERAL GENETIC DNA DOUBLE-HELIX
      particleCount = 120;
      const stemCount = 30;

      // Draw two spiral lines bound with links
      for (let s = 0; s < stemCount; s++) {
        const height = (s / stemCount) * 4.6 - 2.3;
        const angle = (s / stemCount) * Math.PI * 4;

        // Strand A Sphere Node
        const spiralNodeA = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), organicMaterial(GENETIC_COLOR, 0.2, 0.6));
        spiralNodeA.position.set(Math.cos(angle) * 1.1, height, Math.sin(angle) * 1.1);
        mainGroup.add(spiralNodeA);
        organParts.push(spiralNodeA);

        // Strand B Sphere Node
        const spiralNodeB = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), organicMaterial(0x38bdf8, 0.2, 0.6)); // light blue
        spiralNodeB.position.set(-Math.cos(angle) * 1.1, height, -Math.sin(angle) * 1.1);
        mainGroup.add(spiralNodeB);
        organParts.push(spiralNodeB);

        // Interconnecting center peptide ladder bars
        const ladderGeo = new THREE.CylinderGeometry(0.04, 0.04, 2.2, 6);
        const ladderLink = new THREE.Mesh(ladderGeo, organicMaterial(0x475569, 0.4, 0.3));
        ladderLink.position.set(0, height, 0);
        ladderLink.rotation.y = angle;
        ladderLink.rotation.z = Math.PI / 2;
        mainGroup.add(ladderLink);
      }
    }

    // 6. Interactive Disease Infection spots (Highly visible warning flares scaling with ignored years)
    let infectionSpots: THREE.Mesh[] = [];
    if (showInfection && selectedOrgan !== 'general') {
      const progressiveDanger = Math.min(100, Math.floor(dangerScore + yearsIgnored * 12));
      const infectionCount = Math.max(2, Math.floor(progressiveDanger / 18) + (yearsIgnored * 2));
      
      const flashMaterial = new THREE.MeshPhongMaterial({
        color: yearsIgnored === 0 ? 0xef4444 : new THREE.Color().lerpColors(
          new THREE.Color(0xef4444),
          new THREE.Color(0x3e0000), // Toxic dark decayed necrotic purple-black
          yearsIgnored / 5
        ),
        emissive: yearsIgnored === 0 ? 0x991b1b : new THREE.Color().lerpColors(
          new THREE.Color(0x991b1b),
          new THREE.Color(0x1a0202),
          yearsIgnored / 5
        ),
        shininess: 100,
        transparent: true,
        opacity: 0.85
      });

      for (let k = 0; k < infectionCount; k++) {
        // Position strategically around coordinates depending on progressive danger indexes
        const size = (0.13 + (progressiveDanger / 100) * 0.16) * (1 + (yearsIgnored * 0.12));
        const flareGeo = new THREE.SphereGeometry(size, 16, 16);
        const spot = new THREE.Mesh(flareGeo, flashMaterial);

        if (selectedOrgan === 'heart') {
          spot.position.set(0.4 * (k % 2 === 0 ? 1 : -1), -0.4 + (k * 0.25), 0.9 - (k % 3) * 0.08);
        } else if (selectedOrgan === 'lung') {
          spot.position.set(1.1 * (k % 2 === 0 ? 1 : -1), -0.3 + (k * 0.2), 0.7 - (k % 3) * 0.08);
        } else if (selectedOrgan === 'brain') {
          spot.position.set(0.55 * (k % 2 === 0 ? 1 : -1), 0.55 - (k * 0.18), 0.8 - (k % 3) * 0.06);
        } else if (selectedOrgan === 'kidney') {
          spot.position.set(1.2 * (k % 2 === 0 ? 1 : -1), 0.2 - (k * 0.15), 0.65 - (k % 3) * 0.05);
        } else if (selectedOrgan === 'liver') {
          spot.position.set(k % 2 === 0 ? (0.5 + k * 0.15) : (-0.7 - k * 0.1), -0.2 - (k * 0.15), 0.85);
        } else if (selectedOrgan === 'stomach') {
          spot.position.set(-0.3 + (k * 0.12), -0.5 + (k * 0.18), 0.55 - (k % 2) * 0.08);
        }
        mainGroup.add(spot);
        infectionSpots.push(spot);
      }
    }

    // 7. Core Interactive Pointer Drag handlers
    let currentX = 0;
    let currentY = 0;

    const handleMouseDown = (e: MouseEvent) => {
      isMouseDown.current = true;
      previousMousePosition.current = {
        x: e.clientX,
        y: e.clientY
      };
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        isMouseDown.current = true;
        previousMousePosition.current = {
          x: e.touches[0].clientX,
          y: e.touches[0].clientY
        };
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isMouseDown.current) return;
      const deltaMove = {
        x: e.clientX - previousMousePosition.current.x,
        y: e.clientY - previousMousePosition.current.y
      };

      mainGroup.rotation.y += deltaMove.x * 0.007;
      mainGroup.rotation.x += deltaMove.y * 0.007;

      previousMousePosition.current = {
        x: e.clientX,
        y: e.clientY
      };
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isMouseDown.current || e.touches.length !== 1) return;
      const deltaMove = {
        x: e.touches[0].clientX - previousMousePosition.current.x,
        y: e.touches[0].clientY - previousMousePosition.current.y
      };

      mainGroup.rotation.y += deltaMove.x * 0.009;
      mainGroup.rotation.x += deltaMove.y * 0.009;

      previousMousePosition.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY
      };
    };

    const handleMouseUp = () => {
      isMouseDown.current = false;
    };

    // Attach listeners
    canvas.addEventListener('mousedown', handleMouseDown);
    canvas.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    canvas.addEventListener('touchstart', handleTouchStart, { passive: true });
    canvas.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleMouseUp);

    // 8. Rigid Canvas Sizing & Adaptive ResizeObserver (Strict Directive)
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        renderer.setSize(width, height);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      }
    });
    resizeObserver.observe(container);

    // 9. Interactive Animation Render Loop (Realtime beat scaling & glowing)
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      const elapsed = clock.getElapsedTime();
      const speedModifier = vitalityRate / 60; // relative frequency metric
      const t = elapsed * speedModifier;

      // A. Automatic slow idling yaw rotation if enabled
      if (isRotating && !isMouseDown.current) {
        mainGroup.rotation.y = elapsed * 0.22;
        // Float gently on Y axis
        mainGroup.position.y = Math.sin(elapsed * 1.5) * 0.12;
      }

      // B. Animate infection lesions pulsing flash
      if (infectionSpots.length > 0) {
        const glowPhase = 0.5 + 0.5 * Math.sin(elapsed * 4.5);
        infectionSpots.forEach((spot) => {
          (spot.material as THREE.MeshPhongMaterial).opacity = 0.45 + glowPhase * 0.45;
          const currentPulseScale = 1.0 + 0.08 * Math.sin(elapsed * 8.0);
          spot.scale.set(currentPulseScale, currentPulseScale, currentPulseScale);
        });
        pointLight.intensity = 1.0 + glowPhase * 1.4;
      }

      // C. Organic pulsation animations based on specific active models
      if (selectedOrgan === 'heart') {
        // Realistic Double-pump heartbeat pulse
        // Quick short pulse then main recovery phase
        const pulseCycle = (elapsed * 5.8 * speedModifier) % (Math.PI * 2);
        let scale = 1.0;
        if (pulseCycle < Math.PI) {
          scale += Math.sin(pulseCycle) * 0.08;
        } else if (pulseCycle < Math.PI * 1.5) {
          scale += Math.sin((pulseCycle - Math.PI) * 2.5) * 0.035;
        }
        organParts.forEach(part => {
          part.scale.set(scale, scale * 1.05, scale);
        });
      } else if (selectedOrgan === 'lung') {
        // Gentle alveolar volume expand/contract cycle
        const lungsExpand = 1.0 + Math.sin(elapsed * 1.6 * speedModifier) * 0.14;
        organParts.forEach(part => {
          part.scale.set(lungsExpand, 1.0 + Math.abs(lungsExpand - 1.0) * 0.6, lungsExpand * 0.95);
        });
      } else if (selectedOrgan === 'brain' && particlesSystem) {
        // Twinkling synaptic firing rates
        const pArr = particlesSystem.geometry.attributes.position.array as Float32Array;
        for (let idx = 0; idx < pArr.length; idx += 3) {
          // Add micro jitter
          pArr[idx + 1] += Math.sin(elapsed * 3 + idx) * 0.0006 * speedModifier;
        }
        particlesSystem.geometry.attributes.position.needsUpdate = true;
        // Shift particle hues slightly or twinkle sizes
        (particlesSystem.material as THREE.PointsMaterial).size = 0.06 + Math.sin(elapsed * 4.5) * 0.02;
      } else if (selectedOrgan === 'stomach') {
        // Slow muscular motility contractions
        const wave = 1.0 + Math.sin(elapsed * 1.2 * speedModifier) * 0.035;
        organParts.forEach(part => part.scale.set(wave, 1.0, 1.0 + (wave - 1.0)));
      }

      renderer.render(scene, camera);
    };

    animate();

    // 10. Cleanups / teardowns
    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      canvas.removeEventListener('mousedown', handleMouseDown);
      canvas.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      canvas.removeEventListener('touchstart', handleTouchStart);
      canvas.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleMouseUp);
      
      // Dispose materials & geometries
      scene.clear();
      renderer.dispose();
    };
  }, [selectedOrgan, vitalityRate, showInfection, isRotating, dangerScore, yearsIgnored]);

  const activeMeta = ORGAN_METADATA[selectedOrgan];

  return (
    <div className="bg-black/35 rounded-2xl border border-white/10 overflow-hidden flex flex-col md:grid md:grid-cols-12 md:h-[450px]" id="organ-visualizer-section">
      
      {/* LEFT: Complete interactive WebGL 3D View Stage */}
      <div className="md:col-span-8 flex flex-col relative h-[300px] md:h-full bg-radial-stage border-r border-white/5">
        
        {/* Floating Badge Header HUD */}
        <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between pointer-events-none">
          <div className="flex items-center gap-2 bg-black/85 backdrop-blur-md border border-white/10 px-3 py-1.5 rounded-xl pointer-events-auto shadow-lg">
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-ping"></span>
            <div className="text-left text-[11px] font-extrabold text-white">
              <span className="text-brand-500 uppercase">3D Clinical Core:</span> {activeMeta.title}
            </div>
          </div>

          <div className="flex items-center gap-1.5 pointer-events-auto">
            <button
              onClick={() => setIsRotating(!isRotating)}
              className={`p-2 rounded-lg border transition-all cursor-pointer shadow-md ${
                isRotating 
                  ? 'bg-brand-500/20 border-brand-500 text-brand-401' 
                  : 'bg-black/75 border-white/10 text-gray-400'
              }`}
              title={isRotating ? "Pause Auto-rotation" : "Enable Auto-rotation"}
            >
              <RotateCw className={`w-3.5 h-3.5 ${isRotating ? 'animate-spin-slow' : ''}`} />
            </button>
            <button
              onClick={() => setShowInfection(!showInfection)}
              className={`p-2 rounded-lg border transition-all cursor-pointer shadow-md ${
                showInfection 
                  ? 'bg-red-500/20 border-red-500/40 text-red-400' 
                  : 'bg-black/75 border-white/10 text-gray-400'
              }`}
              title={showInfection ? "Hide infection sites" : "Show active infection sites"}
            >
              <Zap className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Primary Interactive WebGL Stage Canvas */}
        <div ref={containerRef} className="w-full flex-1 relative cursor-grab active:cursor-grabbing">
          <canvas ref={canvasRef} className="w-full h-full block" />
        </div>

        {/* Footer Navigation Tip */}
        <div className="absolute bottom-3 left-4 text-[10px] text-gray-400 bg-black/55 backdrop-blur px-2.5 py-1 rounded-md border border-white/5 pointer-events-none">
          🖱️ Click and drag directly on the organ to inspect anatomical boundaries manually.
        </div>
      </div>

      {/* RIGHT: Visual controller HUD panels & clinical facts */}
      <div className="md:col-span-4 bg-zinc-950/95 flex flex-col justify-between h-auto md:h-full overflow-y-auto">
        
        {/* Toggle HUD Tab Menu */}
        <div className="flex border-b border-white/10 text-xs font-bold shrink-0">
          <button
            onClick={() => setActiveTab('visual')}
            className={`flex-1 py-3 text-center border-b transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'visual'
                ? 'border-brand-500 text-brand-400 font-extrabold bg-brand-500/5'
                : 'border-transparent text-gray-400 hover:text-white'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            Control Hub
          </button>
          <button
            onClick={() => setActiveTab('anatomy')}
            className={`flex-1 py-3 text-center border-b transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'anatomy'
                ? 'border-brand-500 text-brand-400 font-extrabold bg-brand-500/5'
                : 'border-transparent text-gray-400 hover:text-white'
            }`}
          >
            <Info className="w-3.5 h-3.5" />
            Anatomical Facts
          </button>
        </div>

        {/* Tab Content body container */}
        <div className="p-4 flex-1 overflow-y-auto space-y-4">
          
          {activeTab === 'visual' ? (
            <div className="space-y-4 text-xs">
              
              {/* Organ Core Selector */}
              <div className="space-y-1.5">
                <label className="text-[10px] text-gray-400 font-black uppercase tracking-wider block">Anatomy Projection</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(Object.keys(ORGAN_METADATA) as Array<keyof typeof ORGAN_METADATA>).map((key) => (
                    <button
                      key={key}
                      onClick={() => {
                        setSelectedOrgan(key);
                        setVitalityRate(ORGAN_METADATA[key].defaultRate);
                      }}
                      className={`py-2 px-2.5 rounded-lg text-[11px] font-bold border text-left transition-all capitalize select-none cursor-pointer flex items-center gap-1.5 ${
                        selectedOrgan === key
                          ? 'bg-brand-500/10 border-brand-500 text-brand-300'
                          : 'bg-white/5 border-white/5 hover:border-white/15 text-gray-350'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full inline-block ${selectedOrgan === key ? 'bg-brand-500' : 'bg-gray-500'}`}></span>
                      {key}
                    </button>
                  ))}
                </div>
              </div>

              {/* Bio Rate Simulation Controller */}
              {selectedOrgan !== 'general' && (
                <div className="space-y-2 bg-white/5 p-3 rounded-xl border border-white/5">
                  <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider">
                    <span className="text-gray-300">{activeMeta.vitalityLabel}</span>
                    <span className="text-brand-400 font-bold">{vitalityRate}</span>
                  </div>
                  <input
                    type="range"
                    min={selectedOrgan === 'lung' ? 8 : 40}
                    max={selectedOrgan === 'lung' ? 32 : 140}
                    value={vitalityRate}
                    onChange={(e) => setVitalityRate(parseInt(e.target.value))}
                    className="w-full accent-brand-500 cursor-pointer h-1.5 bg-black/40 rounded-lg appearance-none"
                  />
                  <div className="text-[9px] text-gray-400 leading-normal">
                    💡 Speed up or slow down the simulated organ motility rate to see the biomechanical reaction under tissue stress.
                  </div>
                </div>
              )}

              {/* Chronological 5-Year Disease Progression Simulation Timeline */}
              <div className="space-y-2.5 bg-gradient-to-b from-red-500/5 to-red-950/15 p-3.5 rounded-2xl border border-red-500/20 shadow-md">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-black text-rose-300 tracking-wider flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-brand-400 animate-[pulse_3s_infinite]" />
                    Ignorance Projection Timeline
                  </span>
                  <span className="text-[10px] font-black bg-red-500/20 text-red-350 border border-red-500/30 px-2 py-0.5 rounded-full uppercase tracking-widest">
                    {yearsIgnored === 0 ? "Year 0: Now" : `${yearsIgnored} ${yearsIgnored === 1 ? 'Year' : 'Years'} Ignored`}
                  </span>
                </div>
                
                <p className="text-[10.5px] text-gray-350 leading-relaxed">
                  Toggle chronopathic damage to simulate clinical outcomes if <strong>{diseaseName}</strong> goes unchecked.
                </p>

                {/* Interactive Slider Segment */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] font-black text-white px-0.5 pb-1">
                    {[0, 1, 2, 3, 4, 5].map((y) => (
                      <button 
                        key={y}
                        onClick={() => setYearsIgnored(y)}
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] transition-all cursor-pointer ${
                          yearsIgnored === y 
                            ? 'bg-rose-600 text-white font-extrabold scale-110 shadow-lg border border-white/20' 
                            : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10'
                        }`}
                      >
                        {y}
                      </button>
                    ))}
                  </div>

                  <input
                    type="range"
                    min={0}
                    max={5}
                    step={1}
                    value={yearsIgnored}
                    onChange={(e) => setYearsIgnored(parseInt(e.target.value))}
                    className="w-full accent-red-500 h-1.5 bg-black/40 rounded-lg appearance-none cursor-pointer"
                  />
                  
                  <div className="flex justify-between text-[8px] text-gray-450 uppercase font-bold tracking-wider px-1">
                    <span>Now</span>
                    <span>1 Yr</span>
                    <span>2 Yrs</span>
                    <span>3 Yrs</span>
                    <span>4 Yrs</span>
                    <span>5 Yrs Max</span>
                  </div>
                </div>

                {/* Contextual Clinical Notes Block */}
                <div className="bg-black/45 border border-white/5 rounded-xl p-2.5 space-y-1">
                  <div className="flex items-start gap-1.5">
                    <AlertTriangle className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${yearsIgnored >= 3 ? 'text-red-500' : 'text-amber-500'}`} />
                    <span className="text-[11px] font-black text-white leading-tight">
                      {getProgressionNotes(selectedOrgan, yearsIgnored, diseaseName).title}
                    </span>
                  </div>
                  <p className="text-[10px] text-gray-350 leading-normal">
                    {getProgressionNotes(selectedOrgan, yearsIgnored, diseaseName).desc}
                  </p>
                </div>
              </div>

              {/* Patient Hazard Status Overview */}
              <div className="bg-red-950/20 border border-red-500/25 p-3 rounded-xl space-y-1.5">
                <span className="text-[10px] uppercase font-black text-rose-300 tracking-wider flex items-center gap-1">
                  <Activity className="w-3.5 h-3.5 text-red-500 animate-pulse" />
                  Visualizing {diseaseName}
                </span>
                <p className="text-[11px] text-gray-300 leading-normal">
                  Red hotspot flares represent locations where <strong>{diseaseName}</strong> triggers elevated cellular inflammation or biomarkers. The Threat score is assessed at <strong>{dangerScore}%</strong>.
                </p>
              </div>

            </div>
          ) : (
            <div className="space-y-4 text-xs leading-relaxed text-gray-300">
              
              <div className="space-y-1">
                <h4 className="text-xs font-extrabold text-white">{activeMeta.title}</h4>
                <p className="text-[11px] text-gray-350">{activeMeta.description}</p>
              </div>

              <div className="space-y-1 pt-1 border-t border-white/5">
                <h5 className="font-extrabold text-brand-400 flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5" />
                  Projection Insights
                </h5>
                <p className="text-[11px] text-gray-350">{activeMeta.functionality}</p>
              </div>

              <div className="space-y-2 pt-2 border-t border-white/5">
                <h5 className="font-extrabold text-white flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  Clinical Metrics
                </h5>
                <ul className="space-y-1.5 list-disc pl-4 text-[11px] text-gray-350">
                  {activeMeta.facts.map((fact, fIdx) => (
                    <li key={fIdx}>{fact}</li>
                  ))}
                </ul>
              </div>

            </div>
          )}

        </div>

        {/* Footer credit branding */}
        <div className="p-3 bg-black/60 border-t border-white/10 text-center shrink-0">
          <div className="text-[9px] text-gray-500 uppercase tracking-widest font-black leading-none flex items-center justify-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-brand-500" />
            Organic Procedural Model Generator V2
          </div>
        </div>

      </div>

    </div>
  );
};

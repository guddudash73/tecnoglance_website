export interface WorkProject {
  id: string;
  slug: string;
  title: string;
  location: string;
  category: string;
  scale: string;
  summary: string;
  objective: string;
  solution: string;
  outcome: string;
  deliverables: string[];
  caption: string;
  imageSrc: string;
  showOnHome?: boolean;
  isVisible?: boolean;
  sortOrder?: number;
}

export const DEFAULT_WORK_PROJECTS: WorkProject[] = [
  {
    id: '1',
    slug: 'powerline-asset-lidar-extraction',
    title: 'Powerline asset & LiDAR extraction',
    location: '8,000+ Linear Miles',
    category: 'LiDAR & Powerline',
    scale: '8,000+ linear miles',
    summary:
      'Classified conductors, towers, poles, and vegetation clearance zones across 8,000+ linear miles for utility analysis and AI/ML readiness.',
    objective:
      'Accurately annotate high-resolution aerial imagery and LiDAR datasets covering 8,000+ linear miles, capturing and classifying all powerline infrastructure for AI/ML model training and utility asset analysis.',
    solution:
      'Classified powerlines, transmission towers, poles, and supporting structures by type, geometry, and operational role. Performed polygon, polyline, point, and 3D labelling with span type, tower height, conductor alignment, phase identification, and clearance zone tagging under multi-level QA/QC.',
    outcome:
      'Delivered AI-ready, spec-compliant datasets alongside 6,000+ sq. km of advanced LiDAR classification (buildings, roads, powerlines, vegetation, ground cover) supporting grid safety and vegetation maintenance.',
    deliverables: [
      'Classified LiDAR point clouds',
      'Conductor & tower extraction',
      '3D span & clearance tagging',
      'Vegetation encroachment zones',
      'Attribute-tagged GIS layers',
      'Multi-level QA/QC logs',
    ],
    caption: 'LiDAR / POWERLINE CORRIDOR',
    imageSrc: '/assets/generated/industry-infra.webp',
    showOnHome: true,
    isVisible: true,
    sortOrder: 1,
  },
  {
    id: '2',
    slug: 'maharashtra-lulc-pano-attribution',
    title: 'LULC with 360° pano attribution',
    location: 'Maharashtra · 3,000 sq. km',
    category: 'GIS & LULC',
    scale: '3,000 sq. km · 64 layers',
    summary:
      'Digitized parcels, sub-parcels, buildings, roads, and water bodies across 64 detailed GIS layers for municipal planning.',
    objective:
      'Create a detailed Land Use / Land Cover (LULC) base map covering approximately 3,000 square kilometers across multiple regions of Maharashtra with 64 standardized layers.',
    solution:
      'Executed high-precision digitization of parcels, sub-parcels, buildings, water bodies, agricultural land classifications, roads, and residential, commercial, and industrial zones enriched with 360° panoramic attribution.',
    outcome:
      'Delivered a unified municipal spatial database enabling authorities to track parcel changes over time and plan urban development and environmental initiatives with confidence.',
    deliverables: [
      '360° pano-attributed base map',
      '64-layer LULC geodatabase',
      'Parcel & sub-parcel polygons',
      'Agricultural & water-body classes',
      'Urban zoning & road network',
      'Topological QA validation',
    ],
    caption: 'MUNICIPAL GIS / 64 LAYERS',
    imageSrc: '/assets/generated/project-romania.webp',
    showOnHome: true,
    isVisible: true,
    sortOrder: 2,
  },
  {
    id: '3',
    slug: 'drone-dgps-photogrammetry-1250',
    title: 'Drone & DGPS photogrammetry',
    location: '1,250 sq. km Survey',
    category: 'Drone & Survey',
    scale: '1,250 sq. km',
    summary:
      'Delivered orthophotos, DTM/DSM, 3D views, contours, profiles, and RTK ground control across 1,250 sq. km.',
    objective:
      'Create a detailed and accurate topographic and photogrammetric map capturing all key geographical, elevation, and permanent site features across 1,250 square kilometers.',
    solution:
      'Conducted integrated DGPS/RTK ground control and drone-based photogrammetry surveys to generate high-resolution orthophoto maps, 3D surface views, sections, contours, and site profiles.',
    outcome:
      'Provided comprehensive digital survey deliverables supporting accurate site planning, engineering design, measurements, and large-scale infrastructure development.',
    deliverables: [
      'High-resolution orthophoto maps',
      '3D views & contour maps',
      'Feature mapping (roads & utilities)',
      'Site profiles & cross-sections',
      'DGPS/RTK boundary & GCP data',
      'RMSE accuracy reports',
    ],
    caption: 'UAV & DGPS / PHOTOGRAMMETRY',
    imageSrc: '/assets/generated/project-australia.webp',
    showOnHome: true,
    isVisible: true,
    sortOrder: 3,
  },
  {
    id: '4',
    slug: 'jsw-physical-stock-verification-ets',
    title: 'JSW physical stock verification using ETS',
    location: 'Industrial & Mining',
    category: 'Mining & ETS',
    scale: 'Coal & Iron Ore Audits',
    summary:
      'Electronic Total Station (ETS) stockpile mapping, 3D models, contours, and volumetric reporting for coal and iron ore.',
    objective:
      'Conduct accurate physical stock verification of coal, iron ore, and other bulk materials at JSW using Electronic Total Station (ETS) for precise volume and quantity estimation.',
    solution:
      'Carried out detailed topographic surveys using ETS to capture high-precision ground data across every stockpile, generating 3D models, contour maps, and verified volumetric calculations.',
    outcome:
      'Delivered reliable stockpile volume and quantity reports enabling accurate inventory management, audit compliance, and operational planning.',
    deliverables: [
      'ETS topographic ground data',
      'Stockpile layout & boundary maps',
      '3D surface models & contours',
      'Volume & quantity reports (MT)',
      'Cross-section verification',
    ],
    caption: 'ETS SURVEY / VOLUMETRIC AUDIT',
    imageSrc: '/assets/Service/survey-services.webp',
    showOnHome: false,
    isVisible: true,
    sortOrder: 4,
  },
  {
    id: '5',
    slug: 'railway-bridge-drone-inspection',
    title: 'UAS (drone)-based railway bridge inspection',
    location: 'Rail Infrastructure',
    category: 'Inspection',
    scale: '4–5 m Safe Flying Offset',
    summary:
      'Systematic aerial visual inspection identifying loose nut bolts, wing wall damage, and exposed steel reinforcement safely.',
    objective:
      'Conduct systematic drone-based visual inspection of a railway bridge to identify structural defects early and support maintenance decisions with higher safety and efficiency than manual methods.',
    solution:
      'Captured high-resolution video and photography of piers, beams, wing walls, and reinforcement zones while maintaining a safe 4–5 meter offset, followed by central design unit review and distress mapping.',
    outcome:
      'Identified minor defects including loose nut bolts, wing wall damage, and exposed steel reinforcement while confirming overall structural condition for prioritized maintenance planning.',
    deliverables: [
      'High-resolution aerial photo & video',
      'Defect location & tagging log',
      'Pier, beam & wing wall assessment',
      'Exposed reinforcement documentation',
      'Maintenance priority report',
    ],
    caption: 'UAS INSPECTION / RAILWAY BRIDGE',
    imageSrc: '/assets/generated/hero-survey.webp',
    showOnHome: false,
    isVisible: true,
    sortOrder: 5,
  },
  {
    id: '6',
    slug: 'building-footprint-insurance-risk',
    title: 'Building footprint & roof asset intelligence',
    location: 'Insurance & Property Risk',
    category: 'GIS & LULC',
    scale: 'AOI-Scale Parcel Database',
    summary:
      'Geo-referenced building footprints, roof condition attributes, and external property assets supporting underwriting and risk analytics.',
    objective:
      'Build a high-accuracy digital database of buildings, land parcels, roof conditions, and external household assets to let insurers evaluate property risk without repeated site visits.',
    solution:
      'Captured building footprints and roof attributes (material, type, rust, ponding, tarp presence, discoloration) alongside pools, enclosures, trampolines, solar panels, and AC units plus parcels and roads.',
    outcome:
      'Enabled faster underwriting, sharper policy pricing, change/fraud validation over time, and stronger environmental risk evaluation with geo-referenced records.',
    deliverables: [
      'Geo-referenced building footprints',
      'Roof material & condition attributes',
      'External asset inventory layers',
      'Parcels, water bodies & road layers',
      'QA-verified spatial database',
    ],
    caption: 'GIS / PROPERTY RISK ANALYTICS',
    imageSrc: '/assets/generated/industry-urban.webp',
    showOnHome: false,
    isVisible: true,
    sortOrder: 6,
  },
];

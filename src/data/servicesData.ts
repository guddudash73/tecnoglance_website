export interface ServiceCapability {
  index: string;
  title: string;
  description: string;
}

export interface ServiceApplication {
  title: string;
  description: string;
}

export interface ServiceDeliveryStep {
  phase: string;
  description: string;
}

export interface RelatedServiceRef {
  slug: string;
  title: string;
}

export interface ServiceDetail {
  slug: string;
  breadcrumb: string;
  title: string;
  subtitle: string;
  caption: string;
  discipline: string;
  capabilitiesEyebrow?: string;
  capabilitiesHeading: string;
  capabilitiesSubheading: string;
  capabilities: ServiceCapability[];
  deliveryHeading?: string;
  deliverySubheading?: string;
  deliverySteps?: ServiceDeliveryStep[];
  applications?: ServiceApplication[];
  related: RelatedServiceRef[];
  ctaPrompt: string;
  motif:
    | 'vision'
    | 'lidar'
    | 'ai'
    | 'telecom'
    | 'mapping'
    | 'land'
    | 'gis'
    | 'cad'
    | 'software'
    | 'survey'
    | 'bim';
  imageSrc: string;
  showOnHome?: boolean;
  homeTitle?: string;
  homeDescription?: string;
  showInCapabilities?: boolean;
  capabilityCategory?: string;
  capabilityMetric?: string;
  capabilityMetricLabel?: string;
  capabilityDeliverables?: string;
  capabilityImageSrc?: string;
  isVisible?: boolean;
  sortOrder?: number;
}

export const SERVICES_DATA: ServiceDetail[] = [
  {
    slug: 'data-annotation',
    breadcrumb: 'HOME / SERVICES / DATA ANNOTATION',
    title: 'Data Annotation',
    subtitle:
      'Label and structure 3D point clouds, LiDAR sequences, aerial imagery, video, and multilingual text for AI/ML training and utility analytics.',
    caption: 'COMPUTER VISION / ANNOTATION',
    discipline: 'Data & AI',
    capabilitiesHeading: 'Annotation for each data type',
    capabilitiesSubheading:
      'Multi-level QA/QC workflows supporting autonomous perception, powerline asset intelligence (8,000+ linear miles), and computer vision datasets.',
    capabilities: [
      {
        index: '01',
        title: '3D point cloud annotation for ADAS',
        description:
          'Classify vehicles, pedestrians, roads, and roadside objects using 3D cuboids and semantic segmentation.',
      },
      {
        index: '02',
        title: 'LiDAR sequence annotation',
        description:
          'Track moving and static objects across sequential frames for ADAS and autonomous perception.',
      },
      {
        index: '03',
        title: 'Powerline & utility feature labeling',
        description:
          'Annotate conductors, towers, poles, span types, phase IDs, and clearance zones across large corridors.',
      },
      {
        index: '04',
        title: 'Image, video & 2D bounding boxes',
        description:
          'Apply precise 2D bounding boxes, keypoint landmarks, and frame-level labels for detection and tracking.',
      },
      {
        index: '05',
        title: 'Line, polygon & geo annotation',
        description:
          'Trace shapes, building footprints, roof attributes, and spatial features for computer vision and GIS.',
      },
      {
        index: '06',
        title: 'Text & multilingual labeling',
        description:
          'Annotate text and multilingual language datasets with multi-pass QA/QC validation.',
      },
    ],
    applications: [
      { title: 'Autonomous driving', description: 'ADAS and 3D perception datasets.' },
      { title: 'Powerline & utilities', description: '8,000+ linear miles annotated and validated.' },
      { title: 'Language & vision models', description: 'Images, video, text, and multilingual data.' },
    ],
    related: [
      { slug: 'lidar-services', title: 'LiDAR Services' },
      { slug: 'ai-product-development', title: 'AI Automation & Agentic Systems' },
      { slug: 'mapping-and-navigation', title: 'Mapping and Navigation' },
    ],
    ctaPrompt: 'Tell us what you need from data annotation.',
    motif: 'vision',
    imageSrc: '/assets/generated/industry-mobility.webp',
  },
  {
    slug: 'lidar-services',
    breadcrumb: 'HOME / SERVICES / LIDAR SERVICES',
    title: 'LiDAR Services',
    subtitle:
      '75+ in-house LiDAR specialists delivering DTM, DSM, DEM, powerline classification, road corridor mapping, and PLS-CADD Method-1 modelling — 20,000+ sq. km / linear km delivered.',
    caption: 'LiDAR / POINT CLOUDS',
    discipline: 'Geospatial & engineering',
    capabilitiesHeading: 'From raw LAS/LAZ to engineering-ready models',
    capabilitiesSubheading:
      'Executed on licensed TerraScan, Spatix, Bentley MicroStation, Civil 3D, OpenRoads Designer, and PLS-CADD software.',
    capabilities: [
      {
        index: '01',
        title: 'Digital Terrain Model (DTM)',
        description:
          'Bare-earth surface generation from manually verified ground points for topographic, railway, drainage, and mining projects.',
      },
      {
        index: '02',
        title: 'Digital Surface Model (DSM)',
        description:
          'Visible top-surface 3D models capturing terrain, buildings, trees, poles, and structures for urban and flood analysis.',
      },
      {
        index: '03',
        title: 'Powerline & utility classification',
        description:
          'Isolate conductors, towers, poles, insulators, ground, and vegetation classes with clearance and corridor checks.',
      },
      {
        index: '04',
        title: 'Transmission & PLS-CADD modelling',
        description:
          'Method-1 modelling: POA placement, ground TIN, stick structures, conductor stringing, thermal sag, and clearance reports.',
      },
      {
        index: '05',
        title: 'LiDAR road survey & corridor mapping',
        description:
          'Extract centrelines, carriageways, shoulders, assets, drainage, longitudinal profiles, cross-sections, and cut-and-fill.',
      },
      {
        index: '06',
        title: 'Advanced classification & hydro',
        description:
          'Multi-class classification (6,000+ sq. km delivered), contours, and topo-bathymetric river & catchment mapping.',
      },
    ],
    applications: [
      { title: 'Power transmission', description: 'PLS-CADD Method-1, sag & vegetation clearance.' },
      { title: 'Roads & corridors', description: 'Geometry, profiles, cross-sections & CAD.' },
      { title: 'Environment & hydro', description: 'DTM/DSM, flood modelling & contours.' },
    ],
    related: [
      { slug: 'survey', title: 'Survey Services' },
      { slug: 'data-annotation', title: 'Data Annotation' },
      { slug: 'mapping-and-navigation', title: 'Mapping and Navigation' },
    ],
    ctaPrompt: 'Tell us what you need from LiDAR services.',
    motif: 'lidar',
    imageSrc: '/assets/generated/industry-infra.webp',
  },
  {
    slug: 'ai-product-development',
    breadcrumb: 'HOME / SERVICES / AI AUTOMATION & AGENTIC SYSTEMS',
    title: 'AI Automation & Agentic Systems',
    subtitle:
      'Design, build, and deploy AI business automations, custom multi-step agent workflows, and reliable agentic systems tailored to your operations.',
    caption: 'AI / AUTOMATION & AGENTS',
    discipline: 'Data & AI',
    capabilitiesHeading: 'Agentic systems engineered for real operations',
    capabilitiesSubheading:
      'From deterministic workflow automation to multi-agent orchestration with human-in-the-loop guardrails, we connect AI directly to the tools your teams run every day.',
    capabilities: [
      {
        index: '01',
        title: 'Business Process Automation',
        description:
          'Automate repetitive back-office tasks across email, documents, ERP, CRM, approvals, and reporting with reliable end-to-end AI pipelines.',
      },
      {
        index: '02',
        title: 'Custom Agent Workflows',
        description:
          'Build goal-driven multi-step AI agents that read context, call APIs, query internal databases, and hand off tasks seamlessly across teams.',
      },
      {
        index: '03',
        title: 'Agentic Systems Architecture',
        description:
          'Design production multi-agent systems with tool-calling permissions, memory layers, evaluation harnesses, fallback routing, and audit logs.',
      },
      {
        index: '04',
        title: 'System Integration & Governance',
        description:
          'Connect LLMs securely to Slack, WhatsApp, CRMs, REST APIs, and databases with role-based access, human approvals, and cost controls.',
      },
    ],
    applications: [
      {
        title: 'Sales & Support Ops',
        description: 'Qualify leads, draft contextual responses, update CRMs, and route tickets automatically.',
      },
      {
        title: 'Document & Finance Ops',
        description: 'Extract data from invoices, RFQs, PDFs, and contracts straight into downstream systems.',
      },
      {
        title: 'Internal Knowledge Agents',
        description: 'Answer policy, project, and operations questions grounded in your private company data.',
      },
    ],
    related: [
      { slug: 'data-annotation', title: 'Data Annotation' },
      { slug: 'gis-software-and-automation', title: 'GIS Software and Automation' },
      { slug: 'software-development', title: 'Software Development' },
    ],
    ctaPrompt: 'Tell us what you want to automate with AI agents.',
    motif: 'ai',
    imageSrc: '/assets/Service/ai product development.webp',
  },
  {
    slug: 'telecommunications',
    breadcrumb: 'HOME / SERVICES / TELECOMMUNICATIONS',
    title: 'Telecommunications',
    subtitle:
      'End-to-end OSP (Outside Plant) telecom engineering — FTTH/FTTx design, construction & permit drawings, pole loading analysis, make-ready engineering, and GIS as-builts.',
    caption: 'OSP TELECOM / UTILITY ENGINEERING',
    discipline: 'Geospatial & engineering',
    capabilitiesHeading: 'Outside Plant (OSP) engineering & GIS posting',
    capabilitiesSubheading:
      'Delivered using ArcGIS, QGIS, 3-GIS, ARAMIS, FROGS, AutoCAD, Visio, O-Calc, PoleForeman, IKE, and Katapult.',
    capabilities: [
      {
        index: '01',
        title: 'FTTH, HLD & LLD design',
        description:
          'Planning, scoping, pre-fielding, feeder paths, FDH locations, F1/F2/F3, DF/AF/DROP, greenfield & brownfield designs.',
      },
      {
        index: '02',
        title: 'Construction drawings',
        description:
          'Conduit drawings, fiber drawings, splice sheets, and straight line diagrams (SLD) ready for field crews.',
      },
      {
        index: '03',
        title: 'Permit & traffic control plans',
        description:
          'Scaled and non-scaled City, County, Municipal, and DOT permit drawings plus site-specific and typical TCPs.',
      },
      {
        index: '04',
        title: 'Pole loading analysis (PLA)',
        description:
          'Line pole and single pole structural analysis using O-Calc and PoleForeman for utility attachments.',
      },
      {
        index: '05',
        title: 'Make-ready engineering',
        description:
          'Overhead pole and underground make-ready packages delivered on O-Calc, IKE, and Katapult workflows.',
      },
      {
        index: '06',
        title: 'GIS posting & as-builts',
        description:
          'Pre-posting and final posting in ArcGIS, QGIS, 3-GIS, ARAMIS, and FROGS alongside AutoCAD and Visio drafting.',
      },
    ],
    applications: [
      { title: 'Fiber rollouts', description: 'FTTH, F1/F2/F3, HLD/LLD & feeder networks.' },
      { title: 'Permitting & ROW', description: 'DOT/municipal permits & traffic control plans.' },
      { title: 'Pole & make-ready', description: 'O-Calc, PoleForeman, IKE & Katapult.' },
    ],
    related: [
      { slug: 'mapping-and-navigation', title: 'Mapping and Navigation' },
      { slug: 'gis-software-and-automation', title: 'GIS Software and Automation' },
      { slug: 'cad-design-and-drafting', title: 'CAD Design and Drafting' },
    ],
    ctaPrompt: 'Tell us what you need from telecommunications.',
    motif: 'telecom',
    imageSrc: '/assets/generated/service-telecom.webp',
  },
  {
    slug: 'mapping-and-navigation',
    breadcrumb: 'HOME / SERVICES / MAPPING AND NAVIGATION',
    title: 'Mapping and Navigation',
    subtitle:
      'Small, medium, and large-scale land-base mapping, cadastral & LULC digitization, 360° pano attribution, ortho rectification, and asset intelligence.',
    caption: 'MAPPING / SPATIAL DATA',
    discipline: 'Geospatial & engineering',
    capabilitiesHeading: 'Land-base, corridor, and urban spatial mapping',
    capabilitiesSubheading:
      'Proven across 3,000 sq. km of 64-layer Maharashtra municipal LULC, building footprints, and high-res ortho rectification.',
    capabilities: [
      {
        index: '01',
        title: 'Land-base & topographical mapping',
        description:
          'Digitize physiography, hydrography, transportation, agriculture, and vegetation with topology & edge-matching QA.',
      },
      {
        index: '02',
        title: 'LULC & 360° pano attribution',
        description:
          '3,000 sq. km Maharashtra municipal mapping covering parcels, sub-parcels, water bodies, roads, and 64 layers.',
      },
      {
        index: '03',
        title: 'Engineering photogrammetry & ortho',
        description:
          'AT setup, RGBI 7.5 cm ortho rectification, 1000×1000m mosaic tiles, seamline editing, and homogenous balancing.',
      },
      {
        index: '04',
        title: 'Building footprints & roof intel',
        description:
          'Extract footprints, roof material/condition (rust, ponding, tarp), solar panels, pools, and AC units for insurance.',
      },
      {
        index: '05',
        title: 'Rail, road & hydro corridors',
        description:
          'Corridor mapping, forestry, agriculture, and environmental layers supporting planning and master plans.',
      },
      {
        index: '06',
        title: 'GIS property tax & urban planning',
        description:
          'Smart cities, regional, zonal, master, urban redevelopment, and municipal property tax GIS datasets.',
      },
    ],
    applications: [
      { title: 'Municipal & Smart Cities', description: 'LULC, property tax & urban master plans.' },
      { title: 'Insurance & property risk', description: 'Building footprints, roofs & asset intel.' },
      { title: 'Corridors & navigation', description: 'Roads, rail, addresses & base maps.' },
    ],
    related: [
      { slug: 'land-information', title: 'Land Information' },
      { slug: 'lidar-services', title: 'LiDAR Services' },
      { slug: 'gis-software-and-automation', title: 'GIS Software and Automation' },
    ],
    ctaPrompt: 'Tell us what you need from mapping and navigation.',
    motif: 'mapping',
    imageSrc: '/assets/generated/mapping-odisha.webp',
  },
  {
    slug: 'land-information',
    breadcrumb: 'HOME / SERVICES / LAND INFORMATION',
    title: 'Land Information',
    subtitle:
      'Organize parcel boundaries, survey points, and property attributes so land records are easier to map and use.',
    caption: 'LAND INFORMATION / GIS IMAGERY',
    discipline: 'Geospatial & engineering',
    capabilitiesHeading: 'Land records in a spatial format',
    capabilitiesSubheading:
      'Bring parcel geometry and property attributes together for land administration and planning.',
    capabilities: [
      {
        index: '01',
        title: 'Digital parcel mapping',
        description:
          'Represent parcel boundaries and survey points in a GIS-ready map.',
      },
      {
        index: '02',
        title: 'Cadastral mapping',
        description:
          'Map property boundaries and relate them to ownership records and land use.',
      },
      {
        index: '03',
        title: 'Property attributes',
        description:
          'Connect parcels with relevant survey and administrative information for review.',
      },
    ],
    applications: [
      { title: 'Land administration', description: 'Parcel maps and linked records.' },
      { title: 'Property management', description: 'Clearer boundaries and attributes.' },
      { title: 'Public planning', description: 'Land information for decisions.' },
    ],
    related: [
      { slug: 'mapping-and-navigation', title: 'Mapping and Navigation' },
      { slug: 'gis-software-and-automation', title: 'GIS Software and Automation' },
      { slug: 'cad-design-and-drafting', title: 'CAD Design and Drafting' },
    ],
    ctaPrompt: 'Tell us what you need from land information.',
    motif: 'land',
    imageSrc: '/assets/generated/industry-urban.webp',
  },
  {
    slug: 'gis-software-and-automation',
    breadcrumb: 'HOME / SERVICES / GIS SOFTWARE AND AUTOMATION',
    title: 'GIS Software and Automation',
    subtitle:
      'Build GIS applications and automate recurring tasks, from combining data sources to managing and analyzing spatial information.',
    caption: 'GIS / EARTH OBSERVATION',
    discipline: 'Geospatial & engineering',
    capabilitiesHeading: 'GIS systems built for your workflows',
    capabilitiesSubheading:
      'Bring data from multiple sources into a usable format, visualize geography, and automate recurring work.',
    capabilities: [
      {
        index: '01',
        title: 'GIS application development',
        description:
          'Develop tailored GIS applications and interfaces for spatial workflows.',
      },
      {
        index: '02',
        title: 'Geospatial databases',
        description:
          'Design databases and integrate spatial data from multiple sources.',
      },
      {
        index: '03',
        title: 'Application and data migration',
        description:
          'Move applications and databases into a new environment or common format.',
      },
      {
        index: '04',
        title: 'Spatial data infrastructure',
        description:
          'Organize how geographic data is exchanged, maintained, and accessed.',
      },
      {
        index: '05',
        title: 'Open-source GIS environments',
        description:
          'Develop solutions using open-source geospatial tools where appropriate.',
      },
      {
        index: '06',
        title: 'Workflow and quality automation',
        description:
          'Automate recurring design, data, and quality tasks across GIS, CAD, and telecom.',
      },
    ],
    applications: [
      { title: 'Government and industry', description: 'Spatial data management and analysis.' },
      { title: 'Design operations', description: 'Repeatable CAD and GIS workflows.' },
      { title: 'Network modernization', description: 'Telecom data and quality processes.' },
    ],
    related: [
      { slug: 'mapping-and-navigation', title: 'Mapping and Navigation' },
      { slug: 'telecommunications', title: 'Telecommunications' },
      { slug: 'cad-design-and-drafting', title: 'CAD Design and Drafting' },
    ],
    ctaPrompt: 'Tell us what you need from GIS software and automation.',
    motif: 'gis',
    imageSrc: '/assets/Service/gis-software-and-automation.webp',
  },
  {
    slug: 'cad-design-and-drafting',
    breadcrumb: 'HOME / SERVICES / CAD DESIGN AND DRAFTING',
    title: 'CAD Design and Drafting',
    subtitle:
      'Create technical drawings and 2D or 3D design documentation for architects, engineers, and construction teams.',
    caption: 'CAD / DRAFTING GRID',
    discipline: 'Geospatial & engineering',
    capabilitiesHeading: 'Technical drawings and design documentation',
    capabilitiesSubheading:
      'Tecnoglance supports architects, engineers, and construction firms with AutoCAD drafting, design, and rendering.',
    capabilities: [
      {
        index: '01',
        title: 'AutoCAD drafting',
        description:
          'Prepare CAD drawings for architecture, engineering, and construction teams.',
      },
      {
        index: '02',
        title: '2D and 3D design drafting',
        description:
          'Develop plans, views, and design documentation in 2D or 3D.',
      },
      {
        index: '03',
        title: 'AutoCAD rendering',
        description:
          'Create rendered views to communicate design intent and support review.',
      },
    ],
    applications: [
      { title: 'Architecture', description: 'Technical drawings and design views.' },
      { title: 'Engineering', description: 'Design and drafting documentation.' },
      { title: 'Construction', description: 'Drawings to communicate project details.' },
    ],
    related: [
      { slug: 'gis-software-and-automation', title: 'GIS Software and Automation' },
      { slug: 'mapping-and-navigation', title: 'Mapping and Navigation' },
      { slug: 'telecommunications', title: 'Telecommunications' },
    ],
    ctaPrompt: 'Tell us what you need from CAD design and drafting.',
    motif: 'cad',
    imageSrc: '/assets/Service/cad-design-and-drafting.webp',
  },
  {
    slug: 'software-development',
    breadcrumb: 'HOME / SERVICES / SOFTWARE DEVELOPMENT',
    title: 'Software Development',
    subtitle:
      'Custom web, mobile, geospatial, and enterprise software engineered with reliable APIs, cloud infrastructure, and ongoing production support.',
    caption: 'SOFTWARE / FULL-STACK & CLOUD',
    discipline: 'Software engineering',
    capabilitiesEyebrow: 'CAPABILITIES',
    capabilitiesHeading: 'Engineering built for real operations',
    capabilitiesSubheading:
      'From custom web, mobile, and GIS platforms to cloud deployment, DevOps, and long-term maintenance, we design, build, and run software end to end.',
    capabilities: [
      {
        index: '01',
        title: 'Custom software & enterprise apps',
        description:
          'Build tailored internal systems, ERPs, client portals, and SaaS platforms engineered around your workflows, permissions, and reporting needs.',
      },
      {
        index: '02',
        title: 'Web & mobile development',
        description:
          'Ship fast, responsive web applications and cross-platform mobile apps for customer experiences, dashboards, and field data collection.',
      },
      {
        index: '03',
        title: 'GIS, LiDAR & spatial software',
        description:
          'Develop custom WebGIS viewers, spatial databases, automated point-cloud processing tools, and extensions for ArcGIS, QGIS, and CAD workflows.',
      },
      {
        index: '04',
        title: 'APIs & system integration',
        description:
          'Design secure REST and GraphQL APIs connecting existing CRMs, ERPs, HRMS platforms, payment gateways, and third-party data services.',
      },
      {
        index: '05',
        title: 'Cloud infrastructure & DevOps',
        description:
          'Architect, deploy, and harden cloud environments across AWS and Cloudflare with CI/CD pipelines, containers, SSL, monitoring, and automated backups.',
      },
      {
        index: '06',
        title: 'Maintenance, QA & modernization',
        description:
          'Keep production systems reliable with automated testing, performance tuning, security patching, legacy upgrades, and ongoing engineering support.',
      },
    ],
    applications: [
      {
        title: 'Enterprise & SaaS',
        description: 'Custom portals, operational platforms, and multi-tenant web apps.',
      },
      {
        title: 'Geospatial & field tech',
        description: 'WebGIS dashboards, LiDAR pipelines, and mobile survey tools.',
      },
      {
        title: 'Cloud & modernization',
        description: 'Infrastructure setup, API integrations, and legacy migrations.',
      },
    ],
    related: [
      { slug: 'ai-product-development', title: 'AI Automation & Agentic Systems' },
      { slug: 'gis-software-and-automation', title: 'GIS Software and Automation' },
      { slug: 'data-annotation', title: 'Data Annotation' },
    ],
    ctaPrompt: 'Tell us what software system you need to build or scale.',
    motif: 'software',
    imageSrc: '/assets/Service/software-development.webp',
  },
  {
    slug: 'survey',
    breadcrumb: 'HOME / SERVICES / SURVEY',
    title: 'Survey Services',
    subtitle:
      'UAV/Drone Survey (2–5 cm GSD), CORS-enabled DGPS, Electronic Total Station (ETS), 3D Laser Scanning, LiDAR & GPR for mining, powerlines, bridges, solar, forestry, and corridors.',
    caption: 'FIELD SURVEY / DRONE, DGPS, ETS & LASER',
    discipline: 'Geospatial & engineering',
    capabilitiesHeading: 'Integrated aerial, ground & asset survey services',
    capabilitiesSubheading:
      'Outputs in LAS/LAZ/PLY, GeoTIFF, OBJ, DXF/SHP/GPKG, DTM/DSM, 1m contours, GCP/RMSE reports — processed on Agisoft Metashape, Pix4D, Global Mapper, AutoCAD & ArcGIS.',
    capabilities: [
      {
        index: '01',
        title: 'Drone / UAV & photogrammetry',
        description:
          '2–5 cm GSD nadir & oblique capture, RGB, multispectral, thermal/NIR, and UAV-based magnetometer surveys (1,250+ sq. km delivered).',
      },
      {
        index: '02',
        title: 'DGPS (CORS) & ETS survey',
        description:
          'GCPs, TBMs, RTK control, topographic & contour mapping, road alignment, setting-out, plot demarcation & JSW bulk stock verification.',
      },
      {
        index: '03',
        title: '3D laser scanning & mines survey',
        description:
          'Volumetric stockpile audits, pit & slope stability, haul road analysis, blast optimization, and geological mapping.',
      },
      {
        index: '04',
        title: 'Powerline, bridge & railway inspection',
        description:
          'Thermal hotspot detection, vegetation encroachment, 4–5m offset bridge defect checks, deformation tracking & RoW audits.',
      },
      {
        index: '05',
        title: 'Forest, solar, pipeline & river mapping',
        description:
          'Canopy/biomass inventory, solar pre-con to O&M, thermal pipeline leak checks, flood modelling & topo-bathymetric river mapping.',
      },
      {
        index: '06',
        title: 'Geo-tagged asset & disaster mapping',
        description:
          'GPS/ETS asset tagging with unique IDs & GIS databases, flood risk zones, post-disaster mapping & debris volume audits.',
      },
    ],
    applications: [
      {
        title: 'Mining & Industrial',
        description: 'Volumetric stockpile audits, JSW stock verification & plant inspections.',
      },
      {
        title: 'Power, Bridges & Corridors',
        description: 'Transmission RoW, railway bridge defects, roads & pipelines.',
      },
      {
        title: 'Solar, Forest & Rivers',
        description: 'Site grading, thermal checks, canopy & flood modelling.',
      },
    ],
    related: [
      { slug: 'lidar-services', title: 'LiDAR Services' },
      { slug: 'mapping-and-navigation', title: 'Mapping and Navigation' },
      { slug: 'land-information', title: 'Land Information' },
    ],
    ctaPrompt: 'Tell us what you need from field survey services.',
    motif: 'survey',
    imageSrc: '/assets/Service/survey-services.webp',
  },
  {
    slug: 'bim',
    breadcrumb: 'HOME / SERVICES / BIM',
    title: 'BIM Services',
    subtitle:
      'End-to-end Building Information Modelling (LOD 200–400), Scan-to-BIM, Architectural, Structural & MEP coordination, 4D/5D BIM, and urban infrastructure engineering.',
    caption: 'BIM / BUILDING INFORMATION MODELING',
    discipline: 'Geospatial & engineering',
    capabilitiesHeading: '12-stage BIM workflow from initiation to digital twin',
    capabilitiesSubheading:
      'Supporting AEC consultants, infrastructure developers, and government agencies with clash-free coordinated models, BOQ/QTO, and as-built handover.',
    capabilities: [
      {
        index: '01',
        title: 'LOD 200 / 300 / 400 modelling',
        description:
          'Design development (LOD 200), detailed design (LOD 300), and fabrication/construction-level (LOD 400) Revit models.',
      },
      {
        index: '02',
        title: 'Arch, Structural & MEP BIM',
        description:
          'Architectural, structural (load calc, reinforcement & BBS), mechanical, electrical, plumbing & fire protection models.',
      },
      {
        index: '03',
        title: 'Scan-to-BIM & reality capture',
        description:
          'Convert 3D laser scans and point clouds into accurate existing-condition and as-built BIM models.',
      },
      {
        index: '04',
        title: 'Clash detection & 4D/5D BIM',
        description:
          'Multi-disciplinary coordination, conflict resolution, 4D time scheduling, and 5D quantity take-off / cost estimation.',
      },
      {
        index: '05',
        title: 'Infrastructure engineering',
        description:
          'Water supply, sewerage, storm water drainage, treated wastewater reuse, MSW, fire fighting, roads & junctions.',
      },
      {
        index: '06',
        title: 'Urban planning & digital twins',
        description:
          'Smart cities, regional, zonal & master plans, sanitation plans, O&M data handover & lifecycle digital twins.',
      },
    ],
    applications: [
      {
        title: 'Buildings & AEC Design',
        description: 'LOD 200–400 Arch, STR, MEP & CAD conversion.',
      },
      {
        title: 'Construction Delivery',
        description: 'Clash detection, BOQ, shop drawings, 4D/5D & procurement.',
      },
      {
        title: 'Urban & Civic Infra',
        description: 'Water, sewerage, drainage, smart cities & digital twins.',
      },
    ],
    related: [
      { slug: 'cad-design-and-drafting', title: 'CAD Design and Drafting' },
      { slug: 'lidar-services', title: 'LiDAR Services' },
      { slug: 'survey', title: 'Survey Services' },
    ],
    ctaPrompt: 'Tell us what you need from BIM services.',
    motif: 'bim',
    imageSrc: '/assets/Service/bim-services.webp',
  },
];

export function getServiceBySlug(slug: string): ServiceDetail | undefined {
  return SERVICES_DATA.find((s) => s.slug === slug);
}

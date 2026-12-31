import type { CompanyFact } from './homeData';

export interface AboutPrinciple {
  number: string;
  title: string;
  description: string;
  imageSrc: string;
  isVisible?: boolean;
  sortOrder?: number;
}

export interface ProjectStep {
  num: string;
  title: string;
  desc: string;
  isVisible?: boolean;
  sortOrder?: number;
}

export interface RegistrationItem {
  label: string;
  value: string;
  note: string;
  isCode: boolean;
}

export interface MissionStat {
  value: string;
  label: string;
}

export interface DirectorQuote {
  name: string;
  title: string;
  quote: string;
  portraitSrc: string;
  attribution: string;
}

export interface ReachNode {
  id: string;
  tag: string;
  label: string;
  title: string;
  desc: string;
  coords: string;
  lonLat: [number, number];
  labelOffset: [number, number];
  labelAnchor?: 'start' | 'end';
  countryId?: string;
  isHQ?: boolean;
  isVisible?: boolean;
  sortOrder?: number;
}

export interface AboutData {
  whoWeAreHeading?: string;
  whoWeAreParagraphs?: string[];
  missionHeading?: string;
  missionSubheading?: string;
  missionParagraphs?: string[];
  missionStats?: MissionStat[];
  companyFacts: CompanyFact[];
  principles: AboutPrinciple[];
  projectSteps: ProjectStep[];
  registrations: RegistrationItem[];
  directorQuote: DirectorQuote;
  reachNodes: ReachNode[];
}

export const DEFAULT_ABOUT_DATA: AboutData = {
  whoWeAreHeading: 'One multidisciplinary team, working worldwide.',
  whoWeAreParagraphs: [
    'Tecnoglance Consulting Pvt. Ltd. (TCPL) is an ISO-certified, MSME (Udyam) and NSIC registered geospatial, engineering, and software company.',
    'With 200+ specialists across disciplines, we support government agencies, PSUs, private enterprises, and international clients across Survey, LiDAR, BIM, Telecom Engineering, GIS Mapping, Data Annotation, and Software.',
  ],
  missionHeading: 'Technology that meets real project needs.',
  missionSubheading:
    'Our engineering and geospatial teams put complex field and spatial data to work across 11 core services.',
  missionParagraphs: [
    'We build precise, scalable solutions and adapt them as project needs evolve — from first survey capture through automated workflows and final delivery.',
    'Our civil engineers, GIS analysts, drone surveyors, and software builders work side by side, ensuring clean topology, clear communication, and dependable handovers.',
  ],
  missionStats: [
    { value: '11', label: 'Service areas' },
    { value: '50+', label: 'Active clients' },
    { value: '4× ISO', label: 'Certified QMS/ISMS' },
  ],
  companyFacts: [
    { label: 'Industries Served', value: '12+ Verticals' },
    { label: 'Quality Control', value: 'Multi-Level QA' },
    { label: 'Client Support', value: '24/7 Availability' },
    { label: 'Data Security', value: 'NDA Backed' },
  ],
  principles: [
    {
      number: '01',
      title: 'Cross-disciplinary teams',
      description:
        '200+ specialists across GIS (70+), LiDAR (75+ dedicated capacity), Telecom & Utility (35+), DGPS & Drone Survey (20+), Software, and Data Processing.',
      imageSrc: '/assets/generated/workplace-odisha.webp',
      isVisible: true,
      sortOrder: 1,
    },
    {
      number: '02',
      title: 'Licensed software stack',
      description:
        'Production on licensed TerraScan, Spatix, Bentley MicroStation, PLS-CADD, AutoCAD, Civil 3D, OpenRoads, ArcGIS, QGIS, Agisoft Metashape, and Pix4D.',
      imageSrc: '/assets/Service/gis-software-and-automation.webp',
      isVisible: true,
      sortOrder: 2,
    },
    {
      number: '03',
      title: 'Field to final deliverable',
      description:
        'End-to-end execution from DGPS/RTK, ETS, UAV & laser scanning capture through point cloud classification, BIM, CAD, and GIS databases.',
      imageSrc: '/assets/generated/industry-infra.webp',
      isVisible: true,
      sortOrder: 3,
    },
    {
      number: '04',
      title: 'Dedicated project support',
      description:
        'Clear communication, milestone tracking, and responsive coordination for government agencies, PSUs, enterprises, and global partners.',
      imageSrc: '/assets/generated/careers-odisha.webp',
      isVisible: true,
      sortOrder: 4,
    },
    {
      number: '05',
      title: 'Quality & compliance driven',
      description:
        'Certified under ISO 9001:2015, ISO/IEC 27001:2022, ISO/IEC 20000-1:2018, and ISO 14001:2015 alongside MSME (Udyam) and NSIC registrations.',
      imageSrc: '/assets/generated/home-about.webp',
      isVisible: true,
      sortOrder: 5,
    },
    {
      number: '06',
      title: 'Systematic QA/QC',
      description:
        'Every dataset undergoes topological checks, edge matching, elevation/surface continuity audits, and spec compliance verification before handover.',
      imageSrc: '/assets/generated/project-romania.webp',
      isVisible: true,
      sortOrder: 6,
    },
  ],
  projectSteps: [
    {
      num: '01',
      title: 'Planning & scope definition',
      desc: 'Define AOI, project boundaries, CRS, point density, classification codes, SOW, and required accuracy standards.',
      isVisible: true,
      sortOrder: 1,
    },
    {
      num: '02',
      title: 'Acquisition & processing',
      desc: 'Capture via drone, LiDAR, DGPS/ETS, or process client LAS/LAZ and imagery into DTM, DSM, CAD, BIM, and GIS outputs.',
      isVisible: true,
      sortOrder: 2,
    },
    {
      num: '03',
      title: 'QA/QC & client delivery',
      desc: 'Validate accuracy, continuity, topology, and class completeness before delivering in project-specified formats.',
      isVisible: true,
      sortOrder: 3,
    },
  ],
  registrations: [
    {
      label: 'Legal name',
      value: 'Tecnoglance Consulting Pvt. Ltd.',
      note: 'Private limited company · Est. 2016',
      isCode: false,
    },
    {
      label: 'Corporate Identity (CIN)',
      value: 'U72900OR2016PTC025872',
      note: 'MCA incorporation CIN',
      isCode: true,
    },
    {
      label: 'MSME / Udyam Registration',
      value: 'UDYAM-OD-19-0014109',
      note: 'Udyam & NSIC registered enterprise',
      isCode: true,
    },
  ],
  directorQuote: {
    name: 'Mr. Dipti Ranjan Nayak',
    title: 'Managing Director, Tecnoglance Consulting Pvt. Ltd.',
    quote:
      '“Our success is measured not only by the projects we deliver, but by the confidence our clients place in us.”',
    portraitSrc: '/assets/About/Mr. Dipti Ranjan Nayak portrait.webp',
    attribution: 'Mr. Dipti Ranjan Nayak · Managing Director',
  },
  reachNodes: [
    {
      id: 'hq',
      tag: 'HEAD OFFICE',
      label: 'Bhubaneswar (HQ)',
      title: 'Bhubaneswar, Odisha',
      desc: 'E-51, 2nd Floor, Infocity, Patia 751024 — global engineering & delivery headquarters.',
      coords: '20.3492° N, 85.8077° E',
      lonLat: [85.8077, 20.3492],
      labelOffset: [12, 16],
      labelAnchor: 'start',
      countryId: '356',
      isHQ: true,
      isVisible: true,
      sortOrder: 1,
    },
    {
      id: 'india',
      tag: 'INDIA',
      label: 'Maharashtra & India',
      title: 'LULC, LiDAR & Survey',
      desc: '3,000 sq. km LULC (64 layers), 6,000+ sq. km LiDAR, mining, ETS stock audits & bridge inspections.',
      coords: '19.7515° N, 75.7139° E',
      lonLat: [75.7139, 19.7515],
      labelOffset: [0, -18],
      labelAnchor: 'start',
      countryId: '356',
      isVisible: true,
      sortOrder: 2,
    },
    {
      id: 'romania',
      tag: 'ROMANIA',
      label: 'Romania',
      title: 'Building interpretation',
      desc: '2D building footprints, heights, and roof attributes in ArcMap.',
      coords: '45.9432° N, 24.9668° E',
      lonLat: [24.9668, 45.9432],
      labelOffset: [12, -6],
      labelAnchor: 'start',
      countryId: '642',
      isVisible: true,
      sortOrder: 3,
    },
    {
      id: 'australia',
      tag: 'AUSTRALIA',
      label: 'New South Wales',
      title: 'New South Wales',
      desc: 'Satellite-derived orthogonal building footprints across NSW.',
      coords: '32.9000° S, 147.0000° E',
      lonLat: [147.0, -32.9],
      labelOffset: [-12, -6],
      labelAnchor: 'end',
      countryId: '036',
      isVisible: true,
      sortOrder: 4,
    },
    {
      id: 'usa',
      tag: 'UNITED STATES',
      label: 'United States',
      title: 'OSP Telecom & LiDAR',
      desc: 'Outside-plant fiber design, permit drawings, PLA (O-Calc/PoleForeman), make-ready & 8,000+ mi powerline annotation.',
      coords: '39.8283° N, 98.5795° W',
      lonLat: [-98.5795, 39.8283],
      labelOffset: [0, -12],
      labelAnchor: 'start',
      countryId: '840',
      isVisible: true,
      sortOrder: 5,
    },
    {
      id: 'uk',
      tag: 'UNITED KINGDOM',
      label: 'United Kingdom',
      title: 'Utility digitization',
      desc: 'Telecom network planning, fiber routing, and cadastral vector QA.',
      coords: '52.8000° N, 1.5000° W',
      lonLat: [-1.5, 52.8],
      labelOffset: [-12, -8],
      labelAnchor: 'end',
      countryId: '826',
      isVisible: true,
      sortOrder: 6,
    },
    {
      id: 'uae',
      tag: 'UAE',
      label: 'UAE',
      title: 'BIM & infrastructure',
      desc: 'LOD 200–400 BIM modeling, MEP coordination, and digital twin assets.',
      coords: '24.4539° N, 54.3773° E',
      lonLat: [54.3773, 24.4539],
      labelOffset: [-12, 18],
      labelAnchor: 'end',
      countryId: '784',
      isVisible: true,
      sortOrder: 7,
    },
    {
      id: 'japan',
      tag: 'JAPAN',
      label: 'Japan',
      title: 'High-density mapping',
      desc: 'Precision LiDAR classification and automated feature extraction QA.',
      coords: '36.2048° N, 138.2529° E',
      lonLat: [138.2529, 36.2048],
      labelOffset: [10, 4],
      labelAnchor: 'start',
      countryId: '392',
      isVisible: true,
      sortOrder: 8,
    },
  ],
};

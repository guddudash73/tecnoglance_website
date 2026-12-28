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
  companyFacts: CompanyFact[];
  principles: AboutPrinciple[];
  projectSteps: ProjectStep[];
  registrations: RegistrationItem[];
  directorQuote: DirectorQuote;
  reachNodes: ReachNode[];
}

export const DEFAULT_ABOUT_DATA: AboutData = {
  companyFacts: [
    { label: 'Founded', value: '2016' },
    { label: 'Headquarters', value: 'Bhubaneswar, IN' },
    { label: 'Delivery Model', value: 'Global & Remote' },
    { label: 'Core Focus', value: 'GIS · LiDAR · Software' },
  ],
  principles: [
    {
      number: '01',
      title: 'Cross-disciplinary expertise',
      description:
        'Specialists in data annotation, geospatial technology, AI, engineering, and software.',
      imageSrc: '/assets/generated/workplace-odisha.webp',
      isVisible: true,
      sortOrder: 1,
    },
    {
      number: '02',
      title: 'Tailored to your project',
      description: 'We adapt our services and resources to the needs and goals of each project.',
      imageSrc: '/assets/Service/gis-software-and-automation.webp',
      isVisible: true,
      sortOrder: 2,
    },
    {
      number: '03',
      title: 'Precision and reliability',
      description: 'We combine practical innovation with a focus on timely, dependable delivery.',
      imageSrc: '/assets/generated/industry-infra.webp',
      isVisible: true,
      sortOrder: 3,
    },
    {
      number: '04',
      title: 'Quick assistance',
      description: 'Round-the-clock availability through email, phone, WhatsApp, and Skype.',
      imageSrc: '/assets/generated/careers-odisha.webp',
      isVisible: true,
      sortOrder: 4,
    },
    {
      number: '05',
      title: 'Customer satisfaction',
      description: 'We stay close to client needs and work to resolve issues without adding complexity.',
      imageSrc: '/assets/generated/home-about.webp',
      isVisible: true,
      sortOrder: 5,
    },
    {
      number: '06',
      title: 'Quality assurance',
      description: 'Dedicated QA professionals test client projects using standardized procedures.',
      imageSrc: '/assets/generated/project-romania.webp',
      isVisible: true,
      sortOrder: 6,
    },
  ],
  projectSteps: [
    {
      num: '01',
      title: 'Define the scope',
      desc: 'Agree on the inputs, intended use, expected deliverables, and quality criteria.',
      isVisible: true,
      sortOrder: 1,
    },
    {
      num: '02',
      title: 'Produce the work',
      desc: 'Use geospatial, engineering, or software workflows suited to the project, on-site or remotely as needed.',
      isVisible: true,
      sortOrder: 2,
    },
    {
      num: '03',
      title: 'Review and deliver',
      desc: 'Test and review the outputs against the agreed requirements before handover.',
      isVisible: true,
      sortOrder: 3,
    },
  ],
  registrations: [
    {
      label: 'Legal name',
      value: 'Tecnoglance Consulting Pvt. Ltd.',
      note: 'Private limited company',
      isCode: false,
    },
    {
      label: 'Corporate Identity (CIN)',
      value: 'U72900OR2016PTC025872',
      note: 'MCA incorporation CIN',
      isCode: true,
    },
    {
      label: 'MSME Registration',
      value: 'ODI9D0001380',
      note: 'Udyam / MSME registration',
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
      desc: 'E-51 Infocity, Patia 751024 — Global delivery & engineering center.',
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
      label: 'India (LiDAR)',
      title: 'Power line classification',
      desc: '3D LiDAR point clouds for utility corridor clearance & sag analysis.',
      coords: '23.2599° N, 77.4126° E',
      lonLat: [77.4126, 23.2599],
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
      title: 'Corridor & urban GIS',
      desc: 'Roadway networks, parcel updates, and AI training annotation datasets.',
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
      title: 'BIM & smart cities',
      desc: '3D BIM modeling, MEP coordination, and digital twin assets.',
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

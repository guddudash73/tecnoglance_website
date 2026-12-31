import type { VisualMotif } from '../components/AbstractPageTransition';

export interface HeroSlide {
  id: string;
  imageSrc: string;
  alt: string;
  isVisible?: boolean;
  sortOrder?: number;
}

export interface SelectedProject {
  id?: string;
  location: string;
  title: string;
  description: string;
  motif: VisualMotif;
  imageSrc: string;
  to: string;
  isVisible?: boolean;
  sortOrder?: number;
}

export interface ClientLogo {
  id?: string;
  name: string;
  sector: string;
  logoUrl?: string;
  isVisible?: boolean;
  sortOrder?: number;
}

export interface TestimonialItem {
  id?: string;
  quote: string;
  author: string;
  role: string;
  isVisible?: boolean;
  sortOrder?: number;
}

export interface DeliveryPillar {
  id?: string;
  title: string;
  description: string;
  meta: string;
  icon: 'layers' | 'shield' | 'lock' | 'globe';
  isVisible?: boolean;
  sortOrder?: number;
}

export interface CompanyFact {
  label: string;
  value: string;
}

export interface HomeData {
  heroHighlightWords: string[];
  servicesHeading?: string;
  servicesSubheading?: string;
  heroSlides: HeroSlide[];
  selectedProjects: SelectedProject[];
  clientLogos: ClientLogo[];
  testimonials: TestimonialItem[];
  deliveryPillars: DeliveryPillar[];
  companyFacts: CompanyFact[];
  showGhostFibers: boolean;
  showTopography: boolean;
  announcementBanner: {
    enabled: boolean;
    text: string;
    linkLabel: string;
    linkHref: string;
  };
}

export const DEFAULT_HOME_DATA: HomeData = {
  heroHighlightWords: ['impact.', 'insight.', 'action.', 'results.'],
  servicesHeading: 'Services built for real-world scale.',
  servicesSubheading:
    'Geospatial, survey, BIM, telecom, AI, and software services for every stage of your project, handled by dedicated analysts and engineers under one roof.',
  heroSlides: [
    {
      id: 'bim',
      imageSrc: '/assets/generated/hero-bim.webp',
      alt: '3D BIM Building Information Modeling and structural digital twin',
      isVisible: true,
      sortOrder: 1,
    },
    {
      id: 'gis',
      imageSrc: '/assets/generated/hero-gis.webp',
      alt: 'Aerial GIS spatial mapping with vector parcel and corridor overlays',
      isVisible: true,
      sortOrder: 2,
    },
    {
      id: 'survey',
      imageSrc: '/assets/generated/hero-survey.webp',
      alt: 'Drone LiDAR and DGPS field surveying across terrain corridor',
      isVisible: true,
      sortOrder: 3,
    },
  ],
  selectedProjects: [
    {
      id: 'powerline-lidar',
      location: '8,000+ Linear Miles',
      title: 'Powerline asset & LiDAR extraction',
      description:
        'Classified conductors, towers, poles, and vegetation clearance zones across 8,000+ linear miles for utility analysis and AI/ML readiness.',
      motif: 'lidar',
      imageSrc: '/assets/generated/industry-infra.webp',
      to: '/work/powerline-asset-lidar-extraction',
      isVisible: true,
      sortOrder: 1,
    },
    {
      id: 'maharashtra-lulc',
      location: 'Maharashtra · 3,000 sq. km',
      title: 'LULC with 360° pano attribution',
      description:
        'Digitized parcels, sub-parcels, buildings, roads, and water bodies across 64 detailed GIS layers for municipal planning.',
      motif: 'urban',
      imageSrc: '/assets/generated/project-romania.webp',
      to: '/work/maharashtra-lulc-pano-attribution',
      isVisible: true,
      sortOrder: 2,
    },
    {
      id: 'drone-dgps-1250',
      location: '1,250 sq. km Survey',
      title: 'Drone & DGPS photogrammetry',
      description:
        'Delivered orthophotos, DTM/DSM, 3D views, contours, profiles, and RTK ground control across 1,250 sq. km.',
      motif: 'mapping',
      imageSrc: '/assets/generated/project-australia.webp',
      to: '/work/drone-dgps-photogrammetry-1250',
      isVisible: true,
      sortOrder: 3,
    },
  ],
  clientLogos: [
    { name: 'ISO 9001:2015', sector: 'Quality', isVisible: true, sortOrder: 1 },
    { name: 'ISO/IEC 27001:2022', sector: 'Security', isVisible: true, sortOrder: 2 },
    { name: 'ISO/IEC 20000-1:2018', sector: 'ITSM', isVisible: true, sortOrder: 3 },
    { name: 'ISO 14001:2015', sector: 'Environment', isVisible: true, sortOrder: 4 },
    { name: 'MSME / Udyam', sector: 'Registered', isVisible: true, sortOrder: 5 },
    { name: 'NSIC', sector: 'Certified', isVisible: true, sortOrder: 6 },
    { name: 'Telecom & Utilities', sector: 'OSP / FTTx', isVisible: true, sortOrder: 7 },
    { name: 'Mining & Bulk Stock', sector: 'ETS / UAV', isVisible: true, sortOrder: 8 },
    { name: 'Railways & Bridges', sector: 'Inspection', isVisible: true, sortOrder: 9 },
    { name: 'Government & PSUs', sector: 'GIS / Survey', isVisible: true, sortOrder: 10 },
  ],
  testimonials: [
    {
      quote:
        '“Dependable turnaround on high-density LiDAR classification, DTM/DSM, and transmission corridor QA workflows.”',
      author: 'Infrastructure Partner',
      role: 'Utility Engineering · India',
      isVisible: true,
      sortOrder: 1,
    },
    {
      quote:
        '“Greatest appreciation to you and your team for the outstanding job you did for us.”',
      author: 'Steeve',
      role: 'Geospatial Delivery',
      isVisible: true,
      sortOrder: 2,
    },
    {
      quote: '“The best Auto CAD and GIS Service provider company.”',
      author: 'Asish Kumar',
      role: 'CAD & Mapping',
      isVisible: true,
      sortOrder: 3,
    },
  ],
  deliveryPillars: [
    {
      title: '200+ in-house specialists',
      description:
        'Multidisciplinary GIS, LiDAR, drone survey, BIM, telecom engineering, software development, and AI automation teams operating as dedicated pods.',
      meta: 'GIS · LiDAR · Survey · BIM · Telecom · Software & AI',
      icon: 'layers',
      isVisible: true,
      sortOrder: 1,
    },
    {
      title: 'Licensed tools & multi-stage QA',
      description:
        'Systematic QA/QC on licensed TerraScan, Spatix, MicroStation, PLS-CADD, ArcGIS, QGIS, AutoCAD, Civil 3D, and Pix4D workflows.',
      meta: 'Spec compliance · Edge-matching & accuracy checks',
      icon: 'shield',
      isVisible: true,
      sortOrder: 2,
    },
    {
      title: 'ISO-certified security & governance',
      description:
        'ISO/IEC 27001:2022, ISO 9001:2015, ISO/IEC 20000-1:2018, and ISO 14001:2015 certified processes with NDA-backed handling for every project.',
      meta: 'MSME / Udyam · NSIC registered',
      icon: 'lock',
      isVisible: true,
      sortOrder: 3,
    },
    {
      title: 'Domestic, PSU & global delivery',
      description:
        'Proven execution across survey, mapping, LiDAR, BIM, telecom, software development, and AI automation programs for government, PSU, enterprise, and international clients.',
      meta: '50+ active clients · Multi-region support',
      icon: 'globe',
      isVisible: true,
      sortOrder: 4,
    },
  ],
  companyFacts: [
    { label: 'Industries Served', value: '12+ Verticals' },
    { label: 'Quality Control', value: 'Multi-Level QA' },
    { label: 'Client Support', value: '24/7 Availability' },
    { label: 'Data Security', value: 'NDA Backed' },
  ],
  showGhostFibers: false,
  showTopography: true,
  announcementBanner: {
    enabled: false,
    text: '',
    linkLabel: '',
    linkHref: '/contact',
  },
};

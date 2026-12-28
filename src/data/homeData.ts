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
      id: 'romania',
      location: 'Romania',
      title: 'Building interpretation in ArcMap',
      description: 'Mapped building footprints, heights, roofs, and other attributes.',
      motif: 'urban',
      imageSrc: '/assets/generated/project-romania.webp',
      to: '/blog/building-interpretation-in-arcmap',
      isVisible: true,
      sortOrder: 1,
    },
    {
      id: 'australia',
      location: 'Australia',
      title: 'Satellite footprint mapping',
      description: 'Extracted building footprints from satellite imagery across New South Wales.',
      motif: 'mapping',
      imageSrc: '/assets/generated/project-australia.webp',
      to: '/blog/satellite-footprint-mapping',
      isVisible: true,
      sortOrder: 2,
    },
    {
      id: 'india',
      location: 'India',
      title: 'Power line classification',
      description: 'Captured 3D line and clearance data to support maintenance and planning.',
      motif: 'lidar',
      imageSrc: '/assets/generated/industry-infra.webp',
      to: '/blog/power-line-classification',
      isVisible: true,
      sortOrder: 3,
    },
  ],
  clientLogos: [
    { name: 'TerraGrid', sector: 'GIS', isVisible: true, sortOrder: 1 },
    { name: 'AeroVector', sector: 'LiDAR', isVisible: true, sortOrder: 2 },
    { name: 'Kalinga Infra', sector: 'Civil', isVisible: true, sortOrder: 3 },
    { name: 'NordicMap', sector: 'Mapping', isVisible: true, sortOrder: 4 },
    { name: 'SkyLine Survey', sector: 'UAV', isVisible: true, sortOrder: 5 },
    { name: 'UrbanAxis BIM', sector: 'BIM', isVisible: true, sortOrder: 6 },
    { name: 'GridPulse Utilities', sector: 'Energy', isVisible: true, sortOrder: 7 },
    { name: 'Vertex GeoAI', sector: 'AI Data', isVisible: true, sortOrder: 8 },
    { name: 'Meridian Roads', sector: 'Transit', isVisible: true, sortOrder: 9 },
    { name: 'Odisha Digital', sector: 'GovTech', isVisible: true, sortOrder: 10 },
  ],
  testimonials: [
    {
      quote:
        '“Dependable turnaround on high-density LiDAR classification and corridor QA workflows.”',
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
      title: 'Cost-effective delivery',
      description:
        'Scalable Bhubaneswar-based production teams that lower turnaround cost without trading away engineering precision.',
      meta: 'Dedicated pods · Flexible ramp-up',
      icon: 'layers',
      isVisible: true,
      sortOrder: 1,
    },
    {
      title: 'Peer-reviewed QA',
      description:
        'Multi-pass validation across point clouds, vector layers, and ML annotations to sustain our 99.5% accuracy benchmark.',
      meta: 'Multi-stage audit · Spec compliance',
      icon: 'shield',
      isVisible: true,
      sortOrder: 2,
    },
    {
      title: 'Data security & NDA',
      description:
        'Isolated project workspaces, strict role-based access, and NDA-backed handling for enterprise and public datasets.',
      meta: 'Encrypted transfer · Access control',
      icon: 'lock',
      isVisible: true,
      sortOrder: 3,
    },
    {
      title: 'Global delivery & support',
      description:
        'Predictable handoffs and milestone reporting for geospatial and engineering teams across India, Europe, and Australia.',
      meta: 'Cross-timezone · Responsive PMs',
      icon: 'globe',
      isVisible: true,
      sortOrder: 4,
    },
  ],
  companyFacts: [
    { label: 'Headquarters', value: 'Infocity, Bhubaneswar' },
    { label: 'Active regions', value: 'India · Europe · Australia' },
    { label: 'Incorporated', value: '2016 · Pvt. Ltd.' },
    { label: 'Engagement', value: 'Dedicated pods & turnkey' },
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

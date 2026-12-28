export interface MediaItem {
  id: number;
  src: string;
  alt: string;
  label: string;
  objectPosition?: string;
  orientation?: 'landscape' | 'portrait' | 'panorama';
  isVisible?: boolean;
  sortOrder?: number;
}

export const MEDIA_ITEMS: MediaItem[] = [
  // Row 1 — High-res office duo (landscape 16:9)
  {
    id: 1,
    src: '/assets/media/media-01.webp',
    alt: 'Team birthday celebration at the Tecnoglance office',
    label: 'Office celebration',
  },
  {
    id: 2,
    src: '/assets/media/media-02.webp',
    alt: 'Tecnoglance team gathering at the Bhubaneswar office',
    label: 'Team gathering',
  },
  // Row 2 — Full-width panorama highlight (landscape 1.57)
  {
    id: 7,
    src: '/assets/media/media-07.webp',
    alt: 'Inside Tecnoglance office culture and collaboration',
    label: 'Office culture',
  },
  // Row 3 — Vertical portrait triptych (9:16 portraits matched to 3:4 frames)
  {
    id: 4,
    src: '/assets/media/media-04.webp',
    alt: 'Tecnoglance team highlight moment',
    label: 'Team highlight',
    objectPosition: 'object-top',
  },
  {
    id: 5,
    src: '/assets/media/media-05.webp',
    alt: 'Tecnoglance office portrait moment',
    label: 'Workplace life',
    objectPosition: 'object-top',
  },
  {
    id: 8,
    src: '/assets/media/media-08.webp',
    alt: 'Tecnoglance workspace vertical highlight',
    label: 'Everyday moments',
    objectPosition: 'object-top',
  },
  // Row 4 — High-res office duo (landscape 16:9)
  {
    id: 3,
    src: '/assets/media/media-03.webp',
    alt: 'Tecnoglance workspace and collaboration space',
    label: 'Workspace',
  },
  {
    id: 6,
    src: '/assets/media/media-06.webp',
    alt: 'Tecnoglance engineering office moment',
    label: 'Engineering floor',
  },
  // Row 5 — Landscape highlights trio (1.50–1.80)
  {
    id: 9,
    src: '/assets/media/media-09.webp',
    alt: 'Tecnoglance office environment highlight',
    label: 'Office space',
  },
  {
    id: 10,
    src: '/assets/media/media-10.webp',
    alt: 'Tecnoglance team & workspace highlight',
    label: 'Collaboration',
  },
  {
    id: 11,
    src: '/assets/media/media-11.webp',
    alt: 'Tecnoglance creative moment highlight',
    label: 'Behind the work',
  },
  // Row 6 — Office milestones & team duo
  {
    id: 12,
    src: '/assets/media/media-12.webp',
    alt: 'Tecnoglance team milestone highlight',
    label: 'Team milestone',
  },
  {
    id: 13,
    src: '/assets/media/media-13.webp',
    alt: 'Tecnoglance workplace culture highlight',
    label: 'Culture',
  },
];

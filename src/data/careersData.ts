export interface CareerRole {
  id?: string;
  role: string;
  team: string;
  location: string;
  summary: string;
  orbitJobId?: number | null;
  isVisible?: boolean;
  sortOrder?: number;
}

export const DEFAULT_OPEN_ROLES: CareerRole[] = [
  {
    id: 'lidar-engineer',
    role: 'LiDAR Engineer',
    team: 'Geospatial & Point Clouds',
    location: 'Bhubaneswar, Odisha',
    summary:
      'Process and classify airborne and mobile LiDAR point clouds for corridor, terrain, and utility mapping programs.',
    orbitJobId: null,
    isVisible: true,
    sortOrder: 1,
  },
  {
    id: 'gis-analyst',
    role: 'GIS Analyst',
    team: 'Mapping & Data QA',
    location: 'Bhubaneswar, Odisha',
    summary:
      'Execute spatial digitization, topology validation, attribution, and quality checks across ArcGIS and QGIS workflows.',
    orbitJobId: null,
    isVisible: true,
    sortOrder: 2,
  },
];

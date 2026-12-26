export type FacadeId = 'oak' | 'walnut' | 'concrete' | 'graphite' | 'sandstone';
export type FrameColorId = 'black' | 'white' | 'bronze';
export type TimeOfDay = 'morning' | 'day' | 'sunset' | 'night';
export type CameraPresetId = 'facade' | 'pool' | 'top' | 'side';

export interface ExtraOptions {
  pool: boolean;
  terrace: boolean;
  garage: boolean;
  landscape: boolean;
  lighting: boolean;
  solar: boolean;
  hotTub: boolean;
  turnkey: boolean;
}

export type ExtraKey = keyof ExtraOptions;

export interface ProjectConfig extends ExtraOptions {
  facade: FacadeId;
  frameColor: FrameColorId;
}

export type ProjectExtraKey = ExtraKey;

export interface PriceBreakdown {
  basePrice: number;
  facadeDelta: number;
  options: Record<ExtraKey, number>;
  extrasTotal: number;
  total: number;
  area: number;
  pricePerSqm: number;
}

export interface ProjectItem {
  id: string;
  code: string;
  name: string;
  area: number;
  basePrice: number;
  floors: number;
  bedrooms: number;
  bedroomsLabel?: string;
  tagline: string;
  description: string;
  conceptLabel: string;
  terraceArea: number;
  bathrooms: number;
  ceilingHeight: string;
  plotAdvice: string;
  orientation: string;
  has3D: boolean;
  artwork: 'monolith' | 'nord' | 'vista' | 'aura';
  features: string[];
  palette: {
    wall: string;
    roof: string;
    glass: string;
    accent: string;
    sky: string;
  };
  accentColor: string;
  tintColor: string;
}

export interface PackageTier {
  id: string;
  name: string;
  tagline: string;
  accentColor: string;
  softColor: string;
  recommended?: boolean;
  highlights: string[];
  config: ProjectConfig;
}

export interface SavedProjectPayload {
  version: 1;
  savedAt: string;
  projectCode: string;
  config: ProjectConfig;
}

export interface LeadFormValues {
  name: string;
  phone: string;
  project: string;
  configuration: string;
  comment: string;
}

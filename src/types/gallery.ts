export type PromptPartType =
  | 'subject'
  | 'action'
  | 'environment'
  | 'composition'
  | 'camera'
  | 'lighting'
  | 'color'
  | 'style'
  | 'mood'
  | 'quality'
  | 'constraint';

export interface PromptPart {
  type: PromptPartType;
  text: string;
  explanation: string;
}

export interface GalleryItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  image: { src: string; width: number; height: number; alt: string };
  category: string;
  style: string[];
  tags: string[];
  featured: boolean;
  createdAt: string;
  prompt: string;
  negativePrompt?: string;
  promptParts: PromptPart[];
  generation: {
    provider: string;
    model: string;
    seed: number;
    steps: number;
    guidance: number;
    width: number;
    height: number;
    aspectRatio: string;
  };
  photography: {
    shotType: string;
    focalLength: string;
    aperture: string;
    shutterSpeed: string;
    iso: string;
    cameraAngle: string;
    lighting: string[];
    colorTemperature: string;
    composition: string[];
    depthOfField: string;
  };
  observations: string[];
  variations: Array<{ label: string; explanation: string; changes: Partial<Record<PromptPartType, string>> }>;
  comparisonGroup: string;
  relatedIds: string[];
}

export interface GalleryFilters {
  query: string;
  category: string;
  style: string;
  shotType: string;
  focalLength: string;
  lighting: string;
  temperature: string;
}

export interface ComposerDraft {
  title: string;
  parts: PromptPart[];
  negativePrompt: string;
}

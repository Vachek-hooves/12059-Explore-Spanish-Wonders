export type PhotoSet = {
  photos: string[];
  completed?: string;
  checks?: number[];
};
export type AtlasProgress = {
  readRegions: string[];
  savedRegions: string[];
  savedPhrases: string[];
  answers: Record<string, number>;
};
export type State = {
  onboarded: boolean;
  saved: string[];
  photos: Record<string, PhotoSet>;
  drafts: Record<string, Record<string, string>>;
  atlas: AtlasProgress;
  legacyMarkers: unknown[];
};
export const initial: State = {
  onboarded: false,
  saved: [],
  photos: {},
  drafts: {},
  atlas: { readRegions: [], savedRegions: [], savedPhrases: [], answers: {} },
  legacyMarkers: [],
};
export function migrateState(value: unknown): State {
  if (!value || typeof value !== 'object') {
    throw new Error('Invalid saved data');
  }
  const v = value as Record<string, unknown>;
  if (!Array.isArray(v.saved) || !v.photos || !v.drafts) {
    throw new Error('Invalid saved data');
  }
  const atlas = (v.atlas || {}) as Partial<AtlasProgress>;
  const strings = (items: unknown) =>
    Array.isArray(items)
      ? items.filter((item): item is string => typeof item === 'string')
      : [];
  const answers: Record<string, number> = {};
  if (atlas.answers && typeof atlas.answers === 'object') {
    Object.entries(atlas.answers).forEach(([id, answer]) => {
      if (Number.isInteger(answer) && answer >= 0 && answer < 3) {
        answers[id] = answer;
      }
    });
  }
  return {
    onboarded: v.onboarded === true,
    saved: strings(v.saved),
    photos: v.photos as State['photos'],
    drafts: v.drafts as State['drafts'],
    atlas: {
      readRegions: strings(atlas.readRegions),
      savedRegions: strings(atlas.savedRegions),
      savedPhrases: strings(atlas.savedPhrases),
      answers,
    },
    legacyMarkers: Array.isArray(v.legacyMarkers)
      ? v.legacyMarkers
      : Array.isArray(v.pins)
      ? v.pins
      : [],
  };
}

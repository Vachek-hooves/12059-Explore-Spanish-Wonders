import {
  regions,
  atlasQuiz,
  regionForPlace,
  quizScore,
} from '../src/data/atlas';
import { phrases } from '../src/data/phrases';
import { places } from '../src/data';
import { initial, migrateState } from '../src/store/state';

test('upgrading preserves personal data and archives removed map markers', () => {
  const old = {
    onboarded: true,
    saved: ['sagrada-familia'],
    photos: { trip: { photos: ['file:///photo.jpg'] } },
    drafts: { fuel: { distance: '120' } },
    pins: [{ id: 'personal', notes: 'My trip' }],
  };
  const upgraded = migrateState(old);
  expect(upgraded.saved).toEqual(old.saved);
  expect(upgraded.photos).toEqual(old.photos);
  expect(upgraded.drafts).toEqual(old.drafts);
  expect(upgraded.legacyMarkers).toEqual(old.pins);
  expect(upgraded.atlas).toEqual(initial.atlas);
  expect(migrateState(upgraded)).toEqual(upgraded);
});
test('quiz progress rejects invalid answers and scores only known questions', () => {
  const state = migrateState({
    ...initial,
    atlas: {
      ...initial.atlas,
      answers: { bad: -1, invalid: 3, text: '1', good: 2 },
    },
  });
  expect(state.atlas.answers).toEqual({ good: 2 });
  expect(quizScore({})).toBe(0);
  const answers = Object.fromEntries(atlasQuiz.map(q => [q.id, q.correct]));
  expect(quizScore({ ...answers, unknown: 0 })).toBe(24);
});
test('every destination opens a regional guide and every quiz question is valid', () => {
  places.forEach(place => expect(regionForPlace(place)).toBeDefined());
  expect(new Set(regions.map(r => r.id)).size).toBe(12);
  expect(new Set(atlasQuiz.map(q => q.id)).size).toBe(24);
  expect(new Set(phrases.map(p => p.id)).size).toBe(20);
  regions.forEach(r => {
    expect(r.source).toMatch(/^https:\/\/www.spain.info\/en\//);
    expect(r.sections).toHaveLength(3);
  });
  atlasQuiz.forEach(q => {
    expect(regions.some(r => r.id === q.regionId)).toBe(true);
    expect(q.options[q.correct]).toBeTruthy();
    expect(new Set(q.options).size).toBe(3);
  });
});

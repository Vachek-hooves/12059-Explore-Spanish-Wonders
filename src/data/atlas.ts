import regionData from './regions.json';
import quizData from './atlasQuiz.json';
import type { Place } from './index';
export const regions = regionData;
export const atlasQuiz = quizData;
export const regionForPlace = (place: Place) =>
  regions.find(region => place.location.includes(region.match));
export const quizScore = (answers: Record<string, number>) =>
  atlasQuiz.reduce(
    (score, q) => score + (answers[q.id] === q.correct ? 1 : 0),
    0,
  );

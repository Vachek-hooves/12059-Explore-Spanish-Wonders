import placeData from './places.json';
import articleData from './articles.json';
import challengeData from './challenges.json';
export const places = placeData;
export const articles = articleData;
export const challenges = challengeData;
export type Place = (typeof places)[number];
export type Article = (typeof articles)[number];
export type Challenge = (typeof challenges)[number];

// Shared by the page, the capture scripts and the score: what is shot, and when each slide's beats fall.
export const DOME_SECONDS = 9.5;
export const MACHINES = ['horoskopos', 'the-antikythera-machine', 'the-snowflake-machine', 'the-pit'];
// Live public sites shown as thumbnails on slide 05: political, studio and museum sites only.
// The stores are counted in SITES and never listed here.
export const SITES = [
  { slug: 'iamwilhelm', url: 'https://iamwilhelm.com/' },
  { slug: 'backgold', url: 'https://backgold.com/' },
  { slug: 'scrollbrief', url: 'https://scrollbrief.com/' },
  { slug: 'advancinglibertymedia', url: 'https://advancinglibertymedia.com/' },
  { slug: 'integritypolling', url: 'https://integritypolling.com/' },
  { slug: 'libertariantoolsuite', url: 'https://libertariantoolsuite.com/' },
  { slug: 'libertarianleadership', url: 'https://libertarianleadership.org/' },
  { slug: 'terpac', url: 'https://terpac.org/' },
  { slug: 'lpwa', url: 'https://lpwa.org/' },
  { slug: 'electpattiegray', url: 'https://electpattiegray.com/' },
  { slug: 'electchaselaporte', url: 'https://electchaselaporte.com/' },
  { slug: 'senseijohnforpresident', url: 'https://senseijohnforpresident.com/' },
  { slug: 'donmyers', url: 'https://donmyers4wastaterep13.com/' },
  { slug: 'justinperoli', url: 'https://justinperoli.com/' },
  { slug: 'ryanforwyoming', url: 'https://ryanforwyoming.com/' },
  { slug: 'governormurta', url: 'https://governormurta.com/' },
  { slug: 'justinmurta', url: 'https://justinmurta.com/' },
  { slug: 'ipickpickens', url: 'https://ipickpickens.com/' },
  { slug: 'dennison4congress', url: 'https://dennison4congress.com/' },
  { slug: 'greasyporcupines', url: 'https://greasyporcupines.com/' },
];

// Each slide: its length, the payoff, the lead-up's roll, and every hit the score sounds (seconds).
// `settle` is when the last element has landed; from there to the end the resolved frame holds.
// The page reads the same numbers, so picture and sound move together.
export const TL = {
  1: { settle: 5.4, dur: 8.5, roll: [0.6, 3.6], pay: 3.6, hits: [[2.0, 'glint'], [3.6, 'hit']] },
  2: { settle: 5.1, dur: 8.5, roll: [0.4, 3.9], pay: 3.9, hits: [[0.4, 'tick'], [1.19, 'tick'], [1.98, 'tick'], [2.76, 'tick'], [3.55, 'tick'], [3.9, 'hit']] },
  3: { settle: 5.9, dur: 9.0, roll: [2.3, 3.2], pay: 3.2, hits: [[1.0, 'tick'], [1.4, 'tick'], [2.45, 'tick'], [2.7, 'tick'], [2.95, 'tick'], [3.2, 'hit'], [4.0, 'hit2'], [4.8, 'hit2']] },
  4: { settle: 5.3, dur: 8.5, roll: [0.4, 3.6], pay: 3.6, hits: [[3.0, 'glint'], [3.6, 'hit']] },
  5: { settle: 5.0, dur: 8.5, roll: [0.3, 3.7], pay: 3.7, hits: [[3.7, 'hit']] },
  6: { settle: 5.4, dur: 8.5, roll: [3.0, 3.6], pay: 3.6, hits: [[0.5, 'tick'], [0.92, 'tick'], [1.34, 'tick'], [1.76, 'tick'], [2.18, 'tick'], [2.6, 'tick'], [3.02, 'tick'], [3.6, 'hit']] },
  7: { settle: 5.5, dur: 9.0, roll: [0.4, 1.6], roll2: [3.2, 4.3], pay: 4.3, hits: [[1.6, 'glint'], [4.3, 'hit']] },
  8: { settle: 5.5, dur: 9.0, roll: [4.4, 5.2], pay: 5.2, hits: [[0.5, 'tick'], [1.05, 'tick'], [1.6, 'tick'], [2.15, 'tick'], [2.7, 'tick'], [3.25, 'tick'], [3.8, 'glint'], [5.2, 'hit']] },
  9: { settle: 5.9, dur: 9.0, roll: [0.3, 3.6], pay: 3.6, hits: [[3.6, 'hit']] },
  10: { settle: 5.9, dur: 9.0, roll: [0.3, 3.9], pay: 3.9, hits: [[3.9, 'hit'], [4.6, 'hit2']] },
};

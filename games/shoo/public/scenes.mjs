// 🏙️ How each place of the stages looks: its backdrop, what hangs and stands in your way (always exactly as big as what the
// engine lets you bump into), what gets thrown, and who is after you.
import { kopitiam } from './scene-kopitiam.mjs';
import { market } from './scene-market.mjs';
import { voiddeck } from './scene-voiddeck.mjs';
import { eastcoast } from './scene-eastcoast.mjs';
import { chinatown } from './scene-chinatown.mjs';
import { mrt } from './scene-mrt.mjs';
import { gardens } from './scene-gardens.mjs';
import { rooftops } from './scene-rooftops.mjs';
import { airport } from './scene-airport.mjs';
import { nationalday } from './scene-nationalday.mjs';
import { paint as kopitiamPaint } from './paint-kopitiam.mjs';
import { paint as marketPaint } from './paint-market.mjs';
import { paint as voiddeckPaint } from './paint-voiddeck.mjs';
import { paint as eastcoastPaint } from './paint-eastcoast.mjs';
import { paint as chinatownPaint } from './paint-chinatown.mjs';
import { paint as rooftopsPaint } from './paint-rooftops.mjs';
import { TRIAL } from './trial.mjs';

// (🧪 the six oldest places, painted again: with people, and no two corners the same)
const anew = (scene, paint) => TRIAL ? { ...scene, paint } : scene;
export const SCENES = Object.freeze({
  kopitiam: anew(kopitiam, kopitiamPaint), market: anew(market, marketPaint), voiddeck: anew(voiddeck, voiddeckPaint), eastcoast: anew(eastcoast, eastcoastPaint),
  chinatown: anew(chinatown, chinatownPaint), mrt, gardens, rooftops: anew(rooftops, rooftopsPaint), airport, nationalday,
});

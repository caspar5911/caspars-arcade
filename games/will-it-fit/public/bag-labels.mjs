import { TRIPS } from './campaign.mjs';
import { LEVELS } from './engine.mjs';

// Display names only. Puzzle IDs, dated links and saved records remain immutable.
export function bagLabel(puzzle) {
  const index = TRIPS.findIndex(bag => bag.id === puzzle?.id);
  if (index >= 0) return `Bag ${index + 1}`;
  const original = LEVELS.findIndex(bag => bag.id === puzzle?.id);
  if (original >= 0) return `Original bag ${original + 1}`;
  const date = /^daily[23]?-(\d{4}-\d{2}-\d{2})$/.exec(puzzle?.id ?? '')?.[1];
  if (date) {
    const instant = new Date(date + 'T00:00:00Z');
    if (Number.isFinite(instant.getTime()) && instant.toISOString().slice(0, 10) === date) {
      return 'Daily puzzle · ' + new Intl.DateTimeFormat('en-SG', {
        day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
      }).format(instant);
    }
  }
  return 'Packing puzzle';
}

export function bagInstruction(puzzle) {
  return `Fit all ${puzzle.pieces.length} items in the bag. Rotate them if you need to.`;
}

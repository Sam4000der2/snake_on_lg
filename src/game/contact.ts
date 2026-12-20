import type { GameState } from './types.ts';
import { collisionFor, destination, legalDirections, same } from './geometry.ts';

// Fraction of the current stride at which the advancing nose hits a solid object.
export function contactFraction(game: GameState) {
  const hit = collisionFor(game, game.direction);
  if (!hit) return 1;
  if (hit === 'self') return legalDirections(game).includes(game.direction) ? 1 : 0.375;
  const cell = destination(game, game.direction);
  if (game.rules.exit && same(cell, game.rules.exit)) return 0.625;
  const block = game.rules.breakables.find(b => same(b.position, cell));
  return block ? block.kind === 'crate' ? 0.3125 : 0.40625 : 0.5;
}

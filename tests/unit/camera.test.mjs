import test from 'node:test';
import assert from 'node:assert/strict';
import { createCamera, boardLayout, screenTarget } from '../../src/camera/index.ts';
import { createGame, DEFAULT_GAME_CONFIG, nextCell } from '../../src/game/index.ts';
import { createClassicSession } from '../../src/play/index.ts';
import { createStorage, defaultData } from '../../src/storage/index.ts';

test('all perspective headings round-trip pointer targets on the floor', () => {
  for (const mode of ['chaser', 'first']) for (const direction of ['up', 'right', 'down', 'left']) {
    const game = { ...createGame(DEFAULT_GAME_CONFIG, () => 0), direction };
    let target = game.snake[0]; for (let i = 0; i < 4; i++) target = nextCell(target, direction);
    const camera = createCamera(game, mode, 1440, 864), p = camera.project(target);
    assert.ok(p);
    const restored = camera.target({ x: p.x / 1440, y: p.y / 864 });
    assert.ok(Math.abs(restored.x - target.x) < 1e-8 && Math.abs(restored.y - target.y) < 1e-8);
    assert.equal(camera.target({ x: 0.5, y: -2 }), null);
  }
});
test('top view preserves square cells and rejects pointer positions in pillarboxes', () => {
  const game = createGame({ columns: 20, rows: 22, initialLength: 9 }, () => 0);
  const layout = boardLayout(20, 22, 1440, 864);
  assert.equal(layout.height, 864); assert.ok(layout.x > 0);
  assert.equal(screenTarget(game, 'top', { x: 0.01, y: 0.5 }, 1440, 864), null);
  const target = screenTarget(game, 'top', { x: (layout.x + 4.5 * layout.size) / 1440, y: 6.5 * layout.size / 864 }, 1440, 864);
  assert.ok(Math.abs(target.x - 4) < 1e-8 && Math.abs(target.y - 6) < 1e-8);
});
test('a stationary screen cursor is projected again after every camera movement and turn', () => {
  const session = createClassicSession(() => 0); session.start('normal');
  for (let i = 0; i < 12; i++) session.advance(250);
  const point = { x: 0.68, y: 0.47 };
  session.setTarget(point, (game, position) => screenTarget(game, 'chaser', position, 990, 594));
  session.advance(180); assert.equal(session.snapshot().game.direction, 'down');
  const snapshot = session.snapshot(), projected = createCamera(snapshot.game, 'chaser', 990, 594).project(snapshot.target);
  assert.ok(Math.abs(projected.x / 990 - point.x) < 1e-8 && Math.abs(projected.y / 594 - point.y) < 1e-8);
  session.advance(180); assert.equal(session.snapshot().game.direction, 'left');
  session.pause(); assert.equal(session.snapshot().target, null);
});
test('held acceleration affects movement and pause clears it; disabled speed-up ignores holding', () => {
  for (const enabled of [false, true]) {
    const session = createClassicSession(() => 0); session.setSpeedUp(enabled); session.start('normal');
    for (let i = 0; i < 12; i++) session.advance(250);
    session.hold('right'); session.advance(180);
    assert.equal(session.snapshot().game.snake[0].x, enabled ? 12 : 11);
    session.pause(); assert.equal(session.snapshot().boosting, false);
    session.resume(); for (let i = 0; i < 12; i++) session.advance(250);
    const x = session.snapshot().game.snake[0].x; session.advance(180);
    assert.equal(session.snapshot().game.snake[0].x, x + 1);
  }
});
test('old rule scores are archived once and new camera/growth preferences survive reload', () => {
  let raw = JSON.stringify({ version: 2, muted: false, probeCount: 2, difficulty: 'normal', highScores: { easy: 10, normal: 80, fast: 30 }, custom: { layout: 2, fruits: 5, obstacles: true, items: false, wrap: true, seconds: 60 }, modeHighScores: { adventure: 100, custom: 50 } });
  const storage = () => createStorage(() => ({ getItem: key => key.endsWith('.v2') ? raw : null, setItem: (key, value) => { raw = value; } }));
  const migrated = storage().load(); assert.equal(migrated.ok, true);
  assert.equal(migrated.data.legacyHighScores.normal, 80); assert.equal(migrated.data.highScores.normal, 0);
  assert.equal(migrated.data.legacyModeHighScores.adventure, 100); assert.equal(migrated.data.custom.growth, 'classic');
  const saved = { ...migrated.data, camera: 'first', adventureCompleted: true, overview: false, speedUp: false, custom: { ...migrated.data.custom, growth: 'random' }, highScores: { easy: 0, normal: 15, fast: 0 } };
  assert.equal(storage().save(saved).ok, true); assert.deepEqual(storage().load().data, saved);
  assert.equal(storage().save({ ...defaultData(), camera: 'first' }).ok, false);
});

/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The CONCERT HALL (PLACEMENT ▸ CONCERT HALL): a shoebox hall. The orchestra is on the raised stage in front of the
 * organ, the audience is in the stalls, and the balconies are along the side walls. The view is from the back of the
 * stalls; you can turn around in it.
 *
 *   where a position stands   On the stage, across is left … right on the front speakers, and more upstage gives
 *                             more of the hall. In the stalls, more to the back turns it more to the surrounds (the
 *                             back row two thirds there) and gives more of the hall.
 *   how tall it stands        How loud (flat = OFF … +10 dB). The lit core in it is its meter.
 *
 * Positions 1-12 start as the orchestra (strings at the lip, winds behind, brass and timpani at the back), 13-16 as the
 * audience. The TAP mixes (PLACE.STAGE.WBSps.ca/rust/venues, /api/concerthall, a long warm hall reverb) to
 * wbs-concerthall-mix. The rack, the faces and the hand are the venue kit (src/modules/venue). This file is the place.
 *
 * Why: the user asked for it (user, 2026-12-08: "a concert hall so orchestra on stage then audience").
 *
 * Why a separate file: each place is its own module repo. Used by: src/app.ts (ConcertHallView).
 */

import { PlaceView } from '../../../../src/modules/venue/view';
import type { Place, V3, Draw } from '../../../../src/modules/venue/set';
import type { Format } from '../../../../src/modules/venue/client';
import { box } from '../../../../src/modules/venue/props';

/** The half width, depth and height of the hall, metres. */
const W = 12, D = 32, H = 15;
/** Where the pan y goes on the floor: 0 the back of the stage … 1 the back row of the stalls. */
const Z0 = D - 1.5, Z1 = 2.0;
/** Gives the floor depth of pan y. */
const zOf = (y: number) => Z0 + y * (Z1 - Z0);
/** The lip of the stage (y 0.47) and its height; the height of the balconies. */
const LIP = zOf(0.47), STAGE_H = 1.1, BALCONY = 6.0;
/** The home rows: pan y and the x of each position. */
const ROWS: [number, number[]][] = [
  [0.38, [-0.75, -0.45, -0.15, 0.15, 0.45, 0.75]], [0.22, [-0.45, -0.15, 0.15, 0.45]], [0.06, [-0.3, 0.3]],
  [0.66, [-0.5, 0.5]], [0.88, [-0.5, 0.5]],
];
/** The speakers: the fronts on each side of the stage, the surrounds on the side walls at the back of the stalls. */
const SPK: Record<Format, [string, number, number, number, number][]> = {
  '2.0': [['L', -W * 0.8, 7, LIP, 0], ['R', W * 0.8, 7, LIP, 1]],
  '4.0': [['L', -W * 0.8, 7, LIP, 0], ['R', W * 0.8, 7, LIP, 1], ['Ls', -W, 5, 4, 2], ['Rs', W, 5, 4, 3]],
  '5.1': [['L', -W * 0.8, 7, LIP, 0], ['R', W * 0.8, 7, LIP, 1], ['C', 0, 8, LIP, 2], ['Ls', -W, 5, 4, 4], ['Rs', W, 5, 4, 5]],
};

/** The CONCERT HALL place. Why: the venue kit draws and pans from it. */
export const CONCERT_HALL: Place = {
  key: 'concerthall', name: 'CONCERT HALL', camY: 13, z0: 18, hmax: 3.6, r: 0.55, format0: '5.1',
  fit: [[-W, 0, 0], [W, 0, 0], [-W, H * 0.7, D], [W, H * 0.7, D]],
  home: (k) => { for (const [y, xs] of ROWS) { if (k < xs.length) return [xs[k], y]; k -= xs.length; } return [0, 0.5]; },
  clamp: (x, y) => [Math.max(-1, Math.min(1, x)), Math.max(0, Math.min(1, y))],
  toWorld: (x, y) => [x * W * 0.85, zOf(y)],
  fromWorld: (X, Z) => [X / (W * 0.85), (Z - Z0) / (Z1 - Z0)],
  speakers: (f) => SPK[f],
  // The orchestra at its desks, the timpani at the back, the audience in its seats. A position can be anything (its WHAT).
  props0: (n) => (n === 12 ? 'TIMPANI' : n <= 11 ? 'STAND' : 'CHAIR'),
  ground: (_X, Z) => (Z >= LIP ? STAGE_H : 0),
  drawFloor: (d: Draw) => {
    const { poly, c, eye } = d;
    // The walls around the camera: the organ and its pipes behind the stage, and the sides with their balconies.
    if (eye[2] < D) {
      poly([[-W, 0, D], [W, 0, D], [W, H, D], [-W, H, D]], c.drop);
      for (let i = -7; i <= 7; i++) {
        const x = i * 0.9, top = 13 - Math.abs(i) * 0.55;
        poly([[x - 0.3, 8, D], [x + 0.3, 8, D], [x + 0.3, top, D], [x - 0.3, top, D]], c.glass, c.board);
      }
      poly([[-W * 0.6, 7.6, D], [W * 0.6, 7.6, D], [W * 0.6, 8, D], [-W * 0.6, 8, D]], c.board);
    }
    for (const s of [-1, 1]) {
      if (s * eye[0] >= W) continue;
      poly([[s * W, 0, 0], [s * W, 0, D], [s * W, H, D], [s * W, H, 0]], c.edge);
      poly([[s * W, BALCONY, 0], [s * W, BALCONY, LIP], [s * (W - 2), BALCONY, LIP], [s * (W - 2), BALCONY, 0]], c.seat, c.board);
    }
    // The floor of the stalls, its rows of seats, the stage.
    poly([[-W, 0, 0], [W, 0, 0], [W, 0, D], [-W, 0, D]], c.floor);
    for (let z = 1.2; z < LIP - 1.6; z += 1.0) {
      for (const [x0, x1] of [[-W * 0.85, -1.0], [1.0, W * 0.85]]) poly([[x0, 0.01, z], [x1, 0.01, z], [x1, 0.01, z + 0.5], [x0, 0.01, z + 0.5]], c.seat);
    }
    box(d, 0, (LIP + D) / 2, W * 1.9, D - LIP, 0, STAGE_H, c.board, c.edge, c.seat);
  },
};

/** The CONCERT HALL view: the venue kit with this place. Why: src/app.ts builds it. */
export class ConcertHallView extends PlaceView {
  constructor(el: HTMLElement) {
    super(el, CONCERT_HALL, 'M456 CONCERT HALL: 1-12 the orchestra on the stage, 13-16 the audience in the stalls; what stands at each is its WHAT. Across is left … right, upstage more of the hall, how far back in the stalls how much toward the surrounds and the hall, how tall how loud. Drag a column to move it, drag its top (or the wheel) for its level; drag the hall to turn round in it');
  }
}

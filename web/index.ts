/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The CONCERT HALL (PLACEMENT ▸ CONCERT HALL): a shoebox hall. The orchestra is on the raised stage in front of the
 * organ, the audience is in the stalls, and the balconies are along the side walls. The view is from the back of the
 * stalls; you can turn around in it.
 *
 *   where a position stands   On the stage, across is left … right on the front speakers, and more upstage gives
 *                             more of the hall. In the stalls, more to the back turns it more to the surrounds (the
 *                             back row two thirds there) and gives more of the hall.
 *   how tall it stands        How loud (flat = OFF … +10 decibels). The lit core in it is its meter.
 *
 * Positions 1-12 start as the orchestra (strings at the lip, winds behind, brass and timpani at the back), 13-16 as the
 * audience. The TAP mixes (SUB MODULE - ENGINE.PLACE.WBSps.ca/rust/venues, /api/concerthall, a long warm hall reverb) to
 * wbs-concerthall-mix. The rack, the faces and the hand are the venue kit (src/modules/venue). This file is the place.
 *
 * Why: the user asked for it (user, 2026-12-08: "a concert hall so orchestra on stage then audience").
 *
 * Why a separate file: each place is its own module repository. Used by: src/app.ts (ConcertHallView).
 */

import { PlaceView } from '../../../../src/modules/venue/view';
import type { Place, V3, Draw } from '../../../../src/modules/venue/set';
import type { Format } from '../../../../src/modules/venue/client';
import { box } from '../../../../src/modules/venue/props';

/** The half width, depth and height of the hall, metres. */
const HALF_WIDTH = 12, DEPTH = 32, HEIGHT = 15;
/** Where the pan depth goes on the floor: 0 the back of the stage … 1 the back row of the stalls. */
const BACK_DEPTH = DEPTH - 1.5, FRONT_DEPTH = 2.0;
/** Gives the floor depth of a pan depth. */
const depthOf = (panDepth: number) => BACK_DEPTH + panDepth * (FRONT_DEPTH - BACK_DEPTH);
/** The lip of the stage (pan depth 0.47) and its height; the height of the balconies. */
const LIP = depthOf(0.47), STAGE_HEIGHT = 1.1, BALCONY = 6.0;
/** The home rows: pan depth and the pan across of each position. */
const ROWS: [number, number[]][] = [
  [0.38, [-0.75, -0.45, -0.15, 0.15, 0.45, 0.75]], [0.22, [-0.45, -0.15, 0.15, 0.45]], [0.06, [-0.3, 0.3]],
  [0.66, [-0.5, 0.5]], [0.88, [-0.5, 0.5]],
];
/** The speakers: the fronts on each side of the stage, the surrounds on the side walls at the back of the stalls. */
const SPEAKERS: Record<Format, [string, number, number, number, number][]> = {
  '2.0': [['L', -HALF_WIDTH * 0.8, 7, LIP, 0], ['R', HALF_WIDTH * 0.8, 7, LIP, 1]],
  '4.0': [['L', -HALF_WIDTH * 0.8, 7, LIP, 0], ['R', HALF_WIDTH * 0.8, 7, LIP, 1], ['Ls', -HALF_WIDTH, 5, 4, 2], ['Rs', HALF_WIDTH, 5, 4, 3]],
  '5.1': [['L', -HALF_WIDTH * 0.8, 7, LIP, 0], ['R', HALF_WIDTH * 0.8, 7, LIP, 1], ['C', 0, 8, LIP, 2], ['Ls', -HALF_WIDTH, 5, 4, 4], ['Rs', HALF_WIDTH, 5, 4, 5]],
};

/** The CONCERT HALL place. Why: the venue kit draws and pans from it. */
export const CONCERT_HALL: Place = {
  key: 'concerthall', name: 'CONCERT HALL', cameraHeight: 13, cameraDepth: 18, hmax: 3.6, radius: 0.55, format0: '5.1',
  fit: [[-HALF_WIDTH, 0, 0], [HALF_WIDTH, 0, 0], [-HALF_WIDTH, HEIGHT * 0.7, DEPTH], [HALF_WIDTH, HEIGHT * 0.7, DEPTH]],
  home: (positionIndex) => { for (const [panDepth, acrossList] of ROWS) { if (positionIndex < acrossList.length) return [acrossList[positionIndex], panDepth]; positionIndex -= acrossList.length; } return [0, 0.5]; },
  clamp: (panAcross, panDepth) => [Math.max(-1, Math.min(1, panAcross)), Math.max(0, Math.min(1, panDepth))],
  toWorld: (panAcross, panDepth) => [panAcross * HALF_WIDTH * 0.85, depthOf(panDepth)],
  fromWorld: (worldAcross, worldDepth) => [worldAcross / (HALF_WIDTH * 0.85), (worldDepth - BACK_DEPTH) / (FRONT_DEPTH - BACK_DEPTH)],
  speakers: (format) => SPEAKERS[format],
  // The orchestra at its desks, the timpani at the back, the audience in its seats. A position can be anything (its WHAT).
  initialProperties: (positionNumber) => (positionNumber === 12 ? 'TIMPANI' : positionNumber <= 11 ? 'STAND' : 'CHAIR'),
  ground: (_worldAcross, worldDepth) => (worldDepth >= LIP ? STAGE_HEIGHT : 0),
  drawFloor: (draw: Draw) => {
    const { polygon: polygon, colours: colours, eye } = draw;
    // The walls around the camera: the organ and its pipes behind the stage, and the sides with their balconies.
    if (eye[2] < DEPTH) {
      polygon([[-HALF_WIDTH, 0, DEPTH], [HALF_WIDTH, 0, DEPTH], [HALF_WIDTH, HEIGHT, DEPTH], [-HALF_WIDTH, HEIGHT, DEPTH]], colours.drop);
      for (let pipeIndex = -7; pipeIndex <= 7; pipeIndex++) {
        const pipeAcross = pipeIndex * 0.9, top = 13 - Math.abs(pipeIndex) * 0.55;
        polygon([[pipeAcross - 0.3, 8, DEPTH], [pipeAcross + 0.3, 8, DEPTH], [pipeAcross + 0.3, top, DEPTH], [pipeAcross - 0.3, top, DEPTH]], colours.glass, colours.board);
      }
      polygon([[-HALF_WIDTH * 0.6, 7.6, DEPTH], [HALF_WIDTH * 0.6, 7.6, DEPTH], [HALF_WIDTH * 0.6, 8, DEPTH], [-HALF_WIDTH * 0.6, 8, DEPTH]], colours.board);
    }
    for (const sideSign of [-1, 1]) {
      if (sideSign * eye[0] >= HALF_WIDTH) continue;
      polygon([[sideSign * HALF_WIDTH, 0, 0], [sideSign * HALF_WIDTH, 0, DEPTH], [sideSign * HALF_WIDTH, HEIGHT, DEPTH], [sideSign * HALF_WIDTH, HEIGHT, 0]], colours.edge);
      polygon([[sideSign * HALF_WIDTH, BALCONY, 0], [sideSign * HALF_WIDTH, BALCONY, LIP], [sideSign * (HALF_WIDTH - 2), BALCONY, LIP], [sideSign * (HALF_WIDTH - 2), BALCONY, 0]], colours.seat, colours.board);
    }
    // The floor of the stalls, its rows of seats, the stage.
    polygon([[-HALF_WIDTH, 0, 0], [HALF_WIDTH, 0, 0], [HALF_WIDTH, 0, DEPTH], [-HALF_WIDTH, 0, DEPTH]], colours.floor);
    for (let rowDepth = 1.2; rowDepth < LIP - 1.6; rowDepth += 1.0) {
      for (const [leftEnd, rightEnd] of [[-HALF_WIDTH * 0.85, -1.0], [1.0, HALF_WIDTH * 0.85]]) polygon([[leftEnd, 0.01, rowDepth], [rightEnd, 0.01, rowDepth], [rightEnd, 0.01, rowDepth + 0.5], [leftEnd, 0.01, rowDepth + 0.5]], colours.seat);
    }
    box(draw, 0, (LIP + DEPTH) / 2, HALF_WIDTH * 1.9, DEPTH - LIP, 0, STAGE_HEIGHT, colours.board, colours.edge, colours.seat);
  },
};

/** The CONCERT HALL view: the venue kit with this place. Why: src/app.ts builds it. */
export class ConcertHallView extends PlaceView {
  constructor(element: HTMLElement) {
    super(element, CONCERT_HALL, 'M456 CONCERT HALL: 1-12 the orchestra on the stage, 13-16 the audience in the stalls; what stands at each is its WHAT. Across is left … right, upstage more of the hall, how far back in the stalls how much toward the surrounds and the hall, how tall how loud. Drag a column to move it, drag its top (or the wheel) for its level; drag the hall to turn round in it');
  }
}

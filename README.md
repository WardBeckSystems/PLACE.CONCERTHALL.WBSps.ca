# PLACE.CONCERTHALL.WBSps.ca

The **CONCERT HALL** of the Ward-Beck XTM (the footer's PLACEMENT drop-up): like the STAGE, a place to mix in, here a
shoebox hall: the orchestra on the raised stage before the organ, the audience in the stalls, balconies along the side
walls, the front speakers either side of the stage and the surrounds on the side walls at the back.

| | |
|---|---|
| Where a position stands | On the stage across is left … right on the front speakers; the further upstage, the more of the **hall** is heard with it. In the stalls, the further back the more it turns toward the surrounds (the back row two thirds there, in 4.0 and 5.1) and the more of the hall. |
| How tall it stands | How loud: flat = OFF … +10 dB. The lit core up the column is its meter. |

Positions 1-12 are the orchestra (strings at the lip, winds behind, brass and timpani at the back), 13-16 the
audience. The bucket is ten modules: the CONCERT HALL eight wide (M456), the POSITION picked (M456B) and the MASTER
(M477). `web/index.ts` is the place; the bucket, faces, camera and hand are the XTM's venue kit (`src/modules/venue`).
The Audio Tap mixes ([PLACE.STAGE.WBSps.ca](https://github.com/WardBeckSystems/PLACE.STAGE.WBSps.ca) `rust/venues`,
`/api/concerthall`, a long warm hall reverb) to `wbs-concerthall-mix`, with its own AES67 transmitter.

## Files

| File | Job |
|---|---|
| `web/index.ts` | The place (`CONCERT_HALL`: its shape, home positions, speakers and floor) and its view (`ConcertHallView`) |
| `test/module-test.json` | The view, the models and the API keys that `tools/module-test.mjs` of the XTM checks |

Test procedure and link check: [TEST.md](TEST.md).

## Licence

Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).

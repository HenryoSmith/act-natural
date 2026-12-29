# Act Natural!

Android build of the Act Natural! game. Every push to `main` builds a signed APK and publishes it as a GitHub release, so Obtainium can pick up updates automatically.

The game itself lives in `app/src/main/assets/game/`.

## Where things are

| File | What is in it |
|---|---|
| `index.html`, `style.css` | the screens and how they look |
| `sim.js` | the rules: maps, crowds, rivals, scoring |
| `js/look.js` | colours, themes and the renderer |
| `js/models.js` | every person, vehicle, building and prop |
| `js/world.js` | the planet surface and starting a round |
| `js/audio.js` | sound, settings and steering |
| `js/gear.js` | everything in the Locker: hats, coats, masks, ship skins and trails, with prices and shapes |
| `js/locker.js` | the Locker screen, and what you own, earn and wear |
| `js/setup.js` | what a brand new player is asked first: name, steering, camera, graphics |
| `js/diary.js` | test version only: notes on how someone plays, for "Copy gameplay info" in Testing tools |
| `js/map-moon.js` | the Training Moon, planet 99, only ever seen in training (its rules are at the end of `maps.js`) |
| `js/train.js` | the training level, lesson by lesson, and the How to play page (pictures in `help/`) |
| `js/finds.js` | the five things hidden on every planet, the counter and 100% mastery |
| `js/menus.js` | menus, galaxy tour, tutorial and results |
| `js/goals.js` | daily missions, awards, stats and online backup |
| `js/level.js` | your level, what each level opens in the Store, and the badges |
| `js/play.js` | camera, drawing and the main loop |

## Tests

`npm install && npm test` plays every map through to the results, opens every menu and finishes the tutorial. The build runs this first, so a broken version is never released.

## Playing online

`web/prepare.py` makes the version for browsers and iPhone Home Screens. The "Play online" job puts it at henryosmith.github.io/act-natural/play after each new version passes its tests.

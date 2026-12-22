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
| `js/locker.js` | outfits, masks, ship skins, trails and the Locker screen |
| `js/menus.js` | menus, galaxy tour, tutorial and results |
| `js/goals.js` | daily missions, awards, stats and online backup |
| `js/play.js` | camera, drawing and the main loop |

## Tests

`npm install && npm test` plays every map through to the results, opens every menu and finishes the tutorial. The build runs this first, so a broken version is never released.

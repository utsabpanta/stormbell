# Stormbell

A six-level platform game that runs in the browser. Pim rides a kite over a rooftop town, a foggy harbor, a glowing wood, a giant clock and a snowy pass, ringing bells to warn people about a storm, and ends at the machine that makes it.

![Six places in Stormbell](picture.png)

Play it at [utsabpant.com/stormbell](https://utsabpant.com/stormbell/), or open `stormbell.html` in any browser. It is one file and needs nothing else.

## Controls

- Arrows or A and D: run
- Space: jump, and hold it to open the kite
- X: blow a gust with the kite
- P: pause, M: sound on or off
- On a phone, buttons appear on the screen

## Code

- `src/levels.js`: the six level maps
- `src/sim.js`: rules, movement and the final boss, with no drawing in it
- `src/art.js` and `src/themes.js`: everything you see, drawn by code
- `src/audio.js`: music and sound, made by the browser from numbers
- `src/main.js` and `src/page.html`: controls, menus and saving

Run `npm install`, then `npm run build`, then `npm test`.

After a change to a map or to movement, run `node tests/solve.js <level 0-5> storm <file>` to check that the level can still be finished, and put the result in `src/demo-runs.json`. The title screen replays those runs.

## Art, sound and fonts

The art, music, sound, characters and levels are original. The two fonts, Berkshire Swash and Alegreya Sans, are under the SIL Open Font License, in `licenses`.

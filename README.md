# Barovia Cartographer's Atlas (*Curse of Strahd: Reloaded*)

An interactive, parchment-styled topographical map of the **Valley of Barovia** built for a party's cartographer and Dungeon Master running DragnaCarta's **Curse of Strahd: Reloaded** ([Eidolon Publishing](https://eidolonpublishing.com/adventures/curse-of-strahd-reloaded)).

## How to Run Locally

No build step or server installation is required:

1. Open `index.html` directly in any modern browser (Chrome, Edge, Firefox, Safari).
2. *(Optional)* To serve over HTTP locally, run any static server in this folder (e.g. `npx serve .` or `python -m http.server 8080`).
3. To deploy to the web later, upload this folder directly to **GitHub Pages**, **Netlify**, **Vercel**, or **Firebase Hosting**.

## Features

- **Stylized Topographical Parchment Map**: Built-in SVG map with elevation contours, mountain hachures (Mount Baratok, Mount Ghakis, Balinok Mountains, Pillarstone of Ravenloft), hatched Svalich Woods, rivers and lakes, double-lined Old Svalich Road, neatline frame, cartouche, and compass rose.
- **Milestone-Driven Fog of War**: Follows *Curse of Strahd: Reloaded* **Act I–IV (Arc A through Arc U)**. Unlocking milestones parts the Mists of Barovia organically, reveals landmarks, and inks the party's journey trail.
- **Bottom Day Timeline & Barovian Calendar**: Tracks elapsed days (`Octyavr 27` onward), lunar phases (including the `Neyavr 15` New Moon), clickable milestone pips, day-by-day scrubbing, and an animated **Play/Pause** journey replay.
- **Dual Mode (Cartographer vs. DM)**:
  - **Cartographer View**: Fog of war is opaque and unvisited landmarks are completely hidden (zero spoilers). Record auto-saved field notes on charted locations, drop custom pins (Camp, Danger, Clue, Rumor, Treasure, Shrine, Note), and measure Barovian miles & travel times with the Ruler tool.
  - **DM View**: Translucent fog peek-through slider, one-click **"Set Party Here"** per arc, editable day numbers per milestone, and a **DM Fog Brush** for off-road detours.
- **Save & Load**: Auto-saves to `localStorage`, plus one-click **Save JSON** / **Load** to back up or share campaign progress between DM and cartographer.

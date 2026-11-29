# Lancer Pilot Dossier

A Lancer pilot and mech sheet for [Owlbear Rodeo](https://www.owlbear.rodeo). Every roll a player makes pops up for the rest of the table in the main Owlbear window, with 3D dice.

- Pilot and mech on one sheet: triggers, talents, licences, core bonuses, gear, bond, frame stats, mounts, weapons and systems
- Every Massif book is built in (Core, KTB, Long Rim, Winter Scar, Solstice Rain, Wallflower, Dustgrave, Shadow of the Wolf and Siren's Song), with licence-aware pickers and rules text for every item
- Rolls for triggers, mech skills, attacks, damage, structure and stress checks, and overcharge
- Import a pilot straight from a COMP/CON export
- Load homebrew COMP/CON content packs (`.lcp`)

## Install (Owlbear Rodeo)

Install link:

```
https://fancy-raptor.github.io/lancer-dossier/manifest.json
```

1. In your Owlbear Rodeo profile, click **Add Extension** and paste the install link.
2. Open your room, open the extension menu and turn **Lancer Pilot Dossier** on for that room. Once it's on in the room, every player in it gets the extension. Players don't need to install it themselves.
3. Click the toolbar icon to open your sheet.

## How the table rolls work

When a player rolls on their sheet, everyone else in the room sees a small pop-up in the bottom-right of the Owlbear window. It shows the roller's callsign and Owlbear name, the dice tumbling, and the total and verdict. It closes itself after a few seconds, or when clicked. The roller sees the result in their own sheet.

Rolls go through Owlbear's built-in broadcast, so there's no server, account or database involved.

## Your data

Each player's sheet is saved in their own browser. Use **Export / import** to back up a pilot or move it to another device. **Open a COMP/CON pilot file** imports a COMP/CON export.

## Content packs

All of Massif's books are already included, built from the data packages Massif publishes under GPL-3.0. For homebrew or third-party content, each player can load their own `.lcp` files: open any **Browse** list and choose **+ Add content pack (.lcp)**. These packs stay in that player's browser.

## Hosting your own copy

1. Create a public GitHub repo named `lancer-dossier` and upload these files to its root.
2. In **Settings → Pages**, deploy from the `main` branch, root folder.
3. Check that `https://<your-name>.github.io/lancer-dossier/manifest.json` opens.
4. If your GitHub name or repo name is different, replace `fancy-raptor.github.io/lancer-dossier` in `manifest.json` with yours. If you fork under another name, also change the `ID` in `src/config.js`.

## Rebuilding the Owlbear scripts

`obr.js`, `background.js` and `roll.js` are bundled from `src/` with the Owlbear SDK:

```
npm install
npm run build
```

`index.html` is the complete sheet in a single file.

## Credits & licence

- LANCER is copyright Massif Press. This is an unofficial fan tool, not affiliated with Massif Press, and made under the [Lancer Third Party License](https://massifpress.com/legal). It includes no Massif art; rules data comes from Massif's published data packages.
- Rules data: [massif-press/lancer-data](https://github.com/massif-press/lancer-data) and Massif's supplement data packages (`@massif/ktb-data`, `long-rim-data`, `ows-data`, `osr-data`, `wallflower-data`, `dustgrave-data`, `sotw-data`, `ssmr-data`), all GPL-3.0. This project is therefore GPL-3.0 too (see `LICENSE`).
- [Owlbear Rodeo SDK](https://github.com/owlbear-rodeo/sdk), MIT. [fflate](https://github.com/101arrowz/fflate), MIT (used to read `.lcp` files).

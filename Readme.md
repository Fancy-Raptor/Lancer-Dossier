<img style="width: 50%; height: auto;" alt="Pilot view" src="https://github.com/user-attachments/assets/2eac9aef-f116-4a73-8a26-84b38a93bf13" /><img style="width: 50%; height: auto;" alt="Mech view" src="https://github.com/user-attachments/assets/9b8edfdb-3709-4894-b108-0318beabc2e1" />

<img style="width: 30%; height: auto;" alt="License view" src="https://github.com/user-attachments/assets/66ff17a8-eddc-4673-9c98-fd13bf8d909b" />
<img style="width: 30%; height: auto;" alt="Table view" src="https://github.com/user-attachments/assets/ca6839be-be89-4a7d-ad36-ab743f286c63" />


<img width="247" height="142" alt="Dice roller" src="https://github.com/user-attachments/assets/e9aa4ce8-fff8-4b20-97ad-778a68b4e18a" />

# Lancer Pilot Dossier

A pilot and mech sheet for [Owlbear Rodeo](https://www.owlbear.rodeo). Every roll a player makes should hopefully pop up for the rest of the table in the main Owlbear window with 3D dice.

- All current (.lcp) content is built in (Core, KTB, Long Rim, Winter Scar, Solstice Rain, Wallflower, Dustgrave, Shadow of the Wolf and Siren's Song) with rules text for every item. Images are referenced from compcon.
- Rolls for triggers, mech skills, attacks, damage, structure and stress checks, and overcharge
- Live table view that shows status, bonds, and triggers of each player
- Option to import a pilot straight from a COMP/CON export (not V2)
- Ability to load homebrew (.lcp) packs
- Link your mech's token to show live HP and heat bars on the map

## Install (Owlbear Rodeo)
> Extensions menu > Add a custom extension
```
https://fancy-raptor.github.io/Lancer-Dossier/manifest.json
```

## How the table rolls work

When a player rolls on their sheet, everyone else in the room sees a small pop-up in the bottom-right of the Owlbear window. It shows the roller's callsign and Owlbear name, the dice tumbling, and the total and verdict. It closes itself after a few seconds or when it's clicked. 

Rolls go through Owlbear's built-in broadcast so there's no server or account creation needed.
Each player's sheet is saved in their own browser. Use **Export / import** to back up a pilot and **Open a COMP/CON pilot file** imports a COMP/CON export.

## Content packs

All of Massif's free release lcps are already included, built from the data packages published under GPL-3.0. For homebrew or third-party content, each player can load their own `.lcp` files: open any **Browse** list and choose **+ Add content pack (.lcp)**. These packs stay in that player's browser.

## Credits & licence

- LANCER is owned by Massif Press. This is an unofficial fan thing, not affiliated with Massif Press, and made under the [Lancer Third Party License](https://massifpress.com/legal). There's no Massif art distributed in the extension.
- Rules: [massif-press/lancer-data](https://github.com/massif-press/lancer-data) and Massif's lcp releases (`ktb-data`, `long-rim-data`, `ows-data`, `osr-data`, `wallflower-data`, `dustgrave-data`, `sotw-data`, `ssmr-data`), all GPL-3.0. 
- [Owlbear Rodeo SDK](https://github.com/owlbear-rodeo/sdk), MIT.
- 7zip used to read `.lcp` files.
- Claude was a great help, especially in formatting all of the lcp data. If that's a hard no I understand and you should really use Witchdice if you're not already!

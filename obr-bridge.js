// Runs inside the sheet (the extension's popover). Sends each roll to everyone else in the room.
import OBR from "@owlbear-rodeo/sdk";
import { ROLL_CHANNEL } from "./config.js";

window.LancerOBR = { ready: false, send() {} };

if (OBR.isAvailable) {
  OBR.onReady(async () => {
    let name = "Player";
    let color = "#2a8a9c";
    try { name = await OBR.player.getName(); color = await OBR.player.getColor(); } catch (e) {}
    window.LancerOBR = {
      ready: true,
      player: name,
      send(roll) {
        // REMOTE: everyone except the roller, who already sees the roll in their own sheet
        OBR.broadcast
          .sendMessage(ROLL_CHANNEL, { ...roll, player: name, color, at: Date.now() }, { destination: "REMOTE" })
          .catch(() => {});
      },
    };
    OBR.player.onChange((p) => { if (p && p.name) window.LancerOBR.player = p.name; });
    setupLayoutToggle();
  });
}

// Sheet window size: "compact" (phone-style column) or "tall" (wider, full height).
const LAYOUT_KEY = "lancer-dossier-layout";
const COMPACT = { w: 440, h: 1000 };
const TALL_W = 1000;
const ICON = {
  // shown in compact mode: expand to the tall view
  tall: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 6V2h4M14 10v4h-4M2 2l5 5M14 14l-5-5"/></svg>',
  // shown in tall mode: shrink to the compact view
  compact: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M7 3v4H3M9 13V9h4M7 7L2 2M9 9l5 5"/></svg>',
};

async function applyLayout(mode) {
  try {
    if (mode === "tall") {
      const [vw, vh] = await Promise.all([OBR.viewport.getWidth(), OBR.viewport.getHeight()]);
      await OBR.action.setWidth(Math.max(COMPACT.w, Math.min(TALL_W, vw - 32)));
      await OBR.action.setHeight(Math.max(400, vh - 16));
    } else {
      await OBR.action.setWidth(COMPACT.w);
      await OBR.action.setHeight(COMPACT.h);
    }
  } catch (e) {}
}

function setupLayoutToggle() {
  let mode = "compact";
  try { if (localStorage.getItem(LAYOUT_KEY) === "tall") mode = "tall"; } catch (e) {}
  const ctl = document.querySelector(".mural-ctl");
  if (!ctl) return;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "mural-btn";
  btn.id = "layout-btn";
  const paint = () => {
    const next = mode === "tall" ? "compact" : "tall";
    btn.innerHTML = ICON[next];
    const label = next === "tall" ? "Wider, full-height sheet" : "Narrow, phone-style sheet";
    btn.title = label;
    btn.setAttribute("aria-label", label);
  };
  btn.onclick = () => {
    mode = mode === "tall" ? "compact" : "tall";
    try { localStorage.setItem(LAYOUT_KEY, mode); } catch (e) {}
    paint();
    applyLayout(mode);
  };
  ctl.prepend(btn);
  paint();
  applyLayout(mode);
}

// The dice pop-up shown in the main window when another player rolls.
import OBR from "@owlbear-rodeo/sdk";
import { ROLL_POPOVER } from "./config.js";
import { DICE3D } from "./dice3d.js";

const $ = (id) => document.getElementById(id);
let data = {};
try { data = JSON.parse(decodeURIComponent(location.hash.slice(1))); } catch (e) {}

const txt = (v, max = 120) => String(v ?? "").slice(0, max);
$("who").textContent = txt(data.who || data.player || "Someone", 40);
if (data.player && data.who && data.player !== data.who) $("player").textContent = txt(data.player, 40);
if (typeof data.color === "string" && /^#[0-9a-f]{3,8}$/i.test(data.color)) document.documentElement.style.setProperty("--pc", data.color);

const dice = (Array.isArray(data.dice) ? data.dice : []).slice(0, 24).map((d) => ({
  sides: [3, 6, 20].includes(+d.sides) ? +d.sides : 6,
  value: Math.max(1, Math.min(20, +d.value || 1)),
  col: /^#[0-9a-f]{6}$/i.test(d.col) ? d.col : "#2a8a9c",
  ink: /^#[0-9a-f]{6}$/i.test(d.ink) ? d.ink : "#ffffff",
  big: !!d.big,
  drop: !!d.drop,
}));

function reveal() {
  $("total").textContent = txt(data.n, 6);
  $("label").textContent = txt(data.t, 80);
  $("sub").textContent = txt(data.sub, 140);
  document.body.classList.add("landed");
}

const SHOW_MS = 5000, FADE_MS = 600;
let closeTimer, fadeTimer;
const card = document.querySelector(".card");
const close = () => { if (OBR.isAvailable) OBR.popover.close(ROLL_POPOVER).catch(() => {}); };
const cancel = () => { clearTimeout(closeTimer); clearTimeout(fadeTimer); card.classList.remove("fading"); };
const scheduleClose = (ms = SHOW_MS) => {
  cancel();
  fadeTimer = setTimeout(() => {
    card.classList.add("fading");
    closeTimer = setTimeout(close, FADE_MS);
  }, ms);
};

const start = () => {
  if (dice.length) {
    $("label").textContent = "Rolling…";
    DICE3D.roll($("dc"), dice).then(() => { reveal(); scheduleClose(); });
  } else {
    $("dc").remove();
    reveal();
    scheduleClose();
  }
};
document.addEventListener("click", close);
card.addEventListener("mouseenter", cancel);
card.addEventListener("mouseleave", () => { if (document.body.classList.contains("landed")) scheduleClose(2000); });
if (OBR.isAvailable) OBR.onReady(start); else start();

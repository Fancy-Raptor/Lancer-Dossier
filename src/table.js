// Map + table features that run inside the sheet window:
//  - link the sheet to a token and draw HP / heat bars under it
//  - publish a small status summary so the GM can see every mech at a glance
import OBR, { buildShape, buildText } from "@owlbear-rodeo/sdk";
import { ID } from "./config.js";

const SHEET_KEY = `${ID}/sheet`; // summary on player metadata and on the linked token
const BAR_KEY = `${ID}/bar`; // marks the bar shapes we own
const HIDE_KEY = `${ID}/hidden`; // room metadata: entries the GM removed from the table
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

let role = "PLAYER";
let sceneReady = false;

export async function setupTable() {
  try { role = await OBR.player.getRole(); } catch (e) {}
  try { sceneReady = await OBR.scene.isReady(); } catch (e) {}
  OBR.scene.onReadyChange((r) => { sceneReady = r; if (r) { sync(); paintLink(); } });
  injectCss();
  setupLinkUi();
  let t;
  window.addEventListener("lancer-sheet-changed", () => { clearTimeout(t); t = setTimeout(sync, 400); });
  sync();
  if (role === "GM") setupGmPanel();
}

/* ---------- publishing ---------- */

async function sync() {
  const sheet = window.LancerSheet;
  if (!sheet) return;
  const s = sheet.summary();
  try { await OBR.player.setMetadata({ [SHEET_KEY]: s }); } catch (e) {}
  if (s.token && sceneReady) await drawBars(s).catch(() => {});
}

// Two bars under the token: HP (teal) and heat (orange). Each is a dark track plus a fill.
async function drawBars(s) {
  const [tok] = await OBR.scene.items.getItems([s.token]);
  if (!tok) { paintLink("missing"); return; }
  // keep the summary on the token too, so the GM still sees it when the player is offline
  await OBR.scene.items.updateItems([s.token], (items) => { items[0].metadata[SHEET_KEY] = s; });
  const b = await OBR.scene.items.getItemBounds([s.token]);
  const w = b.width, h = Math.max(10, w * 0.13), gap = h * 0.25;
  const x = b.min.x, y0 = b.max.y + gap, y1 = y0 + h + gap;
  const frac = (v) => Math.max(0, Math.min(1, v[1] ? v[0] / v[1] : 0));
  const hot = s.heat[0] >= s.heat[1];
  const rects = [
    { k: "hp-bg", x, y: y0, w, h, c: "#0c1114", o: 0.85, z: 0 },
    { k: "hp", x, y: y0, w: w * frac(s.hp), h, c: "#2fb4c8", o: 1, z: 1 },
    { k: "heat-bg", x, y: y1, w, h, c: "#0c1114", o: 0.85, z: 0 },
    { k: "heat", x, y: y1, w: w * frac(s.heat), h, c: hot ? "#ff4d2e" : "#e8913a", o: 1, z: 1 },
  ];
  const labels = [
    { k: "hp-t", x, y: y0, w, h, t: `HP ${s.hp[0]}/${s.hp[1]}${s.os ? ` +${s.os}` : ""}` },
    { k: "heat-t", x, y: y1, w, h, t: `HEAT ${s.heat[0]}/${s.heat[1]}` },
  ];
  const mine = await OBR.scene.items.getItems((i) => i.metadata[BAR_KEY] && i.metadata[BAR_KEY].tok === s.token);
  const byKind = Object.fromEntries(mine.map((i) => [i.metadata[BAR_KEY].k, i]));
  const base = Date.now();
  const tag = (k) => ({ [BAR_KEY]: { tok: s.token, k } });
  const add = [
    ...rects.filter((p) => !byKind[p.k]).map((p) =>
      buildShape().shapeType("RECTANGLE").width(Math.max(0.01, p.w)).height(p.h)
        .position({ x: p.x, y: p.y }).fillColor(p.c).fillOpacity(p.o).strokeWidth(0).strokeOpacity(0)
        .attachedTo(s.token).layer("ATTACHMENT").locked(true).disableHit(true).visible(tok.visible)
        .zIndex(base + p.z).name(`Lancer ${p.k}`).metadata(tag(p.k)).build()),
    ...labels.filter((p) => !byKind[p.k]).map((p) =>
      buildText().textType("PLAIN").plainText(p.t).width(p.w).height(p.h).position({ x: p.x, y: p.y })
        .fontSize(Math.round(p.h * 0.78)).fontWeight(700).fontFamily("Roboto").textAlign("CENTER").textAlignVertical("MIDDLE")
        .fillColor("#ffffff").fillOpacity(1).strokeColor("#0c1114").strokeOpacity(1).strokeWidth(Math.max(1, p.h * 0.12)).padding(0).lineHeight(1)
        .attachedTo(s.token).layer("ATTACHMENT").locked(true).disableHit(true).visible(tok.visible)
        .zIndex(base + 2).name(`Lancer ${p.k}`).metadata(tag(p.k)).build()),
  ];
  if (add.length) await OBR.scene.items.addItems(add);
  const upd = [...rects, ...labels].filter((p) => byKind[p.k]);
  if (upd.length) {
    await OBR.scene.items.updateItems(upd.map((p) => byKind[p.k].id), (items) => {
      items.forEach((it) => {
        const p = upd.find((q) => q.k === it.metadata[BAR_KEY].k);
        it.position = { x: p.x, y: p.y };
        it.visible = tok.visible;
        if (it.type === "TEXT") {
          it.text.plainText = p.t;
          it.text.width = p.w;
          it.text.height = p.h;
          it.text.style.fontSize = Math.round(p.h * 0.78);
        } else {
          it.width = Math.max(0.01, p.w);
          it.height = p.h;
          it.style.fillColor = p.c;
        }
      });
    });
  }
  paintLink();
}

async function removeBars(tokenId) {
  if (!sceneReady || !tokenId) return;
  const mine = await OBR.scene.items.getItems((i) => i.metadata[BAR_KEY] && i.metadata[BAR_KEY].tok === tokenId);
  if (mine.length) await OBR.scene.items.deleteItems(mine.map((i) => i.id));
  await OBR.scene.items.updateItems([tokenId], (items) => { if (items[0]) delete items[0].metadata[SHEET_KEY]; }).catch(() => {});
}

/* ---------- link controls on the Mech Registration card ---------- */

function setupLinkUi() {
  const host = $("#mech .idc");
  if (!host || $("#obr-link")) return;
  const d = document.createElement("div");
  d.id = "obr-link";
  d.innerHTML = `<span class="ol-lbl">Map token</span><span class="ol-st" id="ol-st"></span>
    <button type="button" class="btn sm" id="ol-btn"></button><span class="ol-hint" id="ol-hint"></span>`;
  host.after(d);
  $("#ol-btn").onclick = onLinkClick;
  paintLink();
}

function paintLink(state) {
  const st = $("#ol-st"), btn = $("#ol-btn");
  if (!st || !window.LancerSheet) return;
  const tok = window.LancerSheet.token();
  if (state === "missing") {
    st.textContent = "Linked token isn't in this scene";
  } else {
    st.textContent = tok ? "Linked: HP and heat bars show under your token" : "Not linked";
  }
  btn.textContent = tok ? "Unlink" : "Link selected token";
}

async function onLinkClick() {
  const hint = $("#ol-hint");
  hint.textContent = "";
  const sheet = window.LancerSheet;
  const cur = sheet.token();
  if (cur) {
    await removeBars(cur).catch(() => {});
    sheet.setToken(null);
    paintLink();
    return;
  }
  if (!sceneReady) { hint.textContent = "Open a scene first."; return; }
  const sel = (await OBR.player.getSelection().catch(() => [])) || [];
  if (sel.length !== 1) { hint.textContent = "Click your mech's token on the map so it's the only thing selected, then press Link."; return; }
  const [it] = await OBR.scene.items.getItems(sel);
  if (!it || it.type !== "IMAGE") { hint.textContent = "That isn't a token. Select your mech's token image."; return; }
  sheet.setToken(it.id); // triggers a sync, which draws the bars
  paintLink();
}

/* ---------- GM table view ---------- */

function setupGmPanel() {
  const bar = $("nav.jump");
  if (!bar) return;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.id = "gm-btn";
  btn.title = "Table: every player's mech";
  btn.setAttribute("aria-label", btn.title);
  btn.innerHTML = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="1.5" y="2.5" width="5" height="5"/><rect x="9.5" y="2.5" width="5" height="5"/><rect x="1.5" y="9.5" width="5" height="5"/><rect x="9.5" y="9.5" width="5" height="5"/></svg>';
  const lay = $("#layout-btn");
  lay ? lay.after(btn) : bar.prepend(btn);

  const panel = document.createElement("div");
  panel.id = "gm-panel";
  panel.hidden = true;
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Table");
  panel.innerHTML = `<div class="gm-in"><div class="gm-head"><h3>Table</h3><span class="gm-sub">Every player's mech, live</span><button type="button" class="btn sm" id="gm-clear" hidden>Remove offline</button><button type="button" class="btn sm" id="gm-close">Close</button></div><div class="gm-list" id="gm-list"></div></div>`;
  document.body.appendChild(panel);
  btn.onclick = () => { panel.hidden = !panel.hidden; if (!panel.hidden) refresh(); };
  $("#gm-close").onclick = () => { panel.hidden = true; };
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") panel.hidden = true; });

  let players = [], tokens = [], hidden = {};
  const refresh = async () => {
    try { players = await OBR.party.getPlayers(); } catch (e) {}
    try { hidden = (await OBR.room.getMetadata())[HIDE_KEY] || {}; } catch (e) {}
    try { if (sceneReady) tokens = await OBR.scene.items.getItems((i) => i.metadata[SHEET_KEY]); } catch (e) {}
    render();
  };
  OBR.party.onChange((p) => { players = p; if (!panel.hidden) render(); });
  OBR.room.onMetadataChange((m) => { hidden = m[HIDE_KEY] || {}; if (!panel.hidden) render(); });
  $("#gm-list").addEventListener("click", (e) => {
    const b = e.target.closest("[data-rm]");
    if (b) removeEntries([b.dataset.rm]);
  });
  $("#gm-clear").onclick = () => removeEntries([...current.values()].filter((x) => !x.online).map((x) => x.s.uid));

  // Hide entries from the table. An entry comes back only if that sheet sends a newer update.
  // Linked tokens also lose their stored summary and bars, so overwritten characters don't linger.
  async function removeEntries(uids) {
    if (!uids.length) return;
    const next = { ...hidden };
    const cutoff = Date.now() - 30 * 864e5;
    Object.keys(next).forEach((k) => { if (next[k] < cutoff) delete next[k]; });
    uids.forEach((u) => { const x = current.get(u); next[u] = Math.max(Date.now(), (x && x.s.at) || 0); });
    hidden = next;
    try { await OBR.room.setMetadata({ [HIDE_KEY]: next }); } catch (e) {}
    if (sceneReady) {
      const toks = tokens.filter((t) => uids.includes(t.metadata[SHEET_KEY] && t.metadata[SHEET_KEY].uid)).map((t) => t.id);
      for (const id of toks) await removeBars(id).catch(() => {});
    }
    render();
  }
  let current = new Map();
  OBR.scene.items.onChange((items) => { tokens = items.filter((i) => i.metadata[SHEET_KEY]); if (!panel.hidden) render(); });

  function render() {
    const by = new Map();
    const put = (s, who, online) => {
      if (!s || !s.uid) return;
      const old = by.get(s.uid);
      if (!old || (s.at || 0) > (old.s.at || 0)) by.set(s.uid, { s, who: who || (old && old.who) || "", online: online || (old && old.online) });
      else if (online) { old.online = true; old.who = who; }
    };
    players.forEach((p) => put(p.metadata && p.metadata[SHEET_KEY], p.name, true));
    tokens.forEach((t) => put(t.metadata[SHEET_KEY], "", false));
    for (const [u, x] of by) if (hidden[u] && (x.s.at || 0) <= hidden[u]) by.delete(u);
    current = by;
    $("#gm-clear").hidden = ![...by.values()].some((x) => !x.online);
    const list = [...by.values()].sort((a, b) => a.s.call.localeCompare(b.s.call));
    $("#gm-list").innerHTML = list.length ? list.map(card).join("")
      : `<p class="gm-empty">No player sheets yet. Players appear here once they open the Lancer Pilot Dossier in this room, or link a token.</p>`;
  }
}

function pips(cur, max, cls) {
  let o = "";
  for (let i = 0; i < max; i++) o += `<i class="${i < cur ? cls : ""}"></i>`;
  return `<span class="gm-pips">${o}</span>`;
}
function meter(v, cls) {
  const f = v[1] ? Math.max(0, Math.min(1, v[0] / v[1])) : 0;
  return `<span class="gm-meter"><span class="${cls}" style="width:${(f * 100).toFixed(0)}%"></span></span>`;
}
function card({ s, who, online }) {
  const hpFull = s.hp[0] <= 0 ? " gm-down" : "";
  return `<article class="gm-card${hpFull}">
    <header><b>${esc(s.call)}</b><span>${esc(s.mech || "Unnamed mech")} · ${esc(s.mfr)} ${esc(s.frame)} · LL${esc(s.ll)}</span>
      <em class="${online ? "on" : ""}">${online ? esc(who || "online") : "offline"}</em>
      <button type="button" class="gm-rm" data-rm="${esc(s.uid)}" title="Remove from the table" aria-label="Remove ${esc(s.call)} from the table">&times;</button></header>
    <div class="gm-row"><span class="gm-k">HP</span>${meter(s.hp, "hp")}<span class="gm-v">${s.hp[0]}/${s.hp[1]}${s.os ? ` +${s.os} OS` : ""}${s.burn ? ` · burn ${s.burn}` : ""}</span></div>
    <div class="gm-row"><span class="gm-k">Heat</span>${meter(s.heat, s.heat[0] >= s.heat[1] ? "heat hot" : "heat")}<span class="gm-v">${s.heat[0]}/${s.heat[1]}</span></div>
    <div class="gm-row"><span class="gm-k">Struct</span>${pips(s.str[0], s.str[1], "on")}<span class="gm-k">Stress</span>${pips(s.stress[0], s.stress[1], "on")}</div>
    <div class="gm-stats">Armor <b>${s.armor}</b> · Evasion <b>${s.eva}</b> · E-def <b>${s.edef}</b> · Speed <b>${s.speed}</b> · Save <b>${s.save}</b> · Sensors <b>${s.sensors}</b> · Tech <b>${s.tech >= 0 ? "+" : ""}${s.tech}</b></div>
    <div class="gm-stats">Repairs <b>${s.rep[0]}/${s.rep[1]}</b> · Core power <b>${s.cp ? "ready" : "used"}</b> · Overcharge <b>${["+1", "+1d3", "+1d6", "+1d6+4"][Math.min(3, s.oc)]}</b> next · Pilot HP <b>${s.php[0]}/${s.php[1]}</b></div>
    ${!("trig" in s) ? `<div class="gm-stats gm-old">Triggers and bond appear after this player's sheet updates.</div>` : `
    <div class="gm-stats"><span class="gm-k">Triggers</span> ${s.trig.length ? esc(s.trig.join(", ")) : "none"}</div>
    <div class="gm-stats"><span class="gm-k">Bond</span> ${s.bond ? `<b>${esc(s.bond)}</b>${s.bondPw && s.bondPw.length ? ` · ${esc(s.bondPw.join(", "))}` : ""}` : "none"}</div>`}
    ${s.status && s.status.length ? `<div class="gm-chips">${s.status.map((x) => `<span>${esc(x)}</span>`).join("")}</div>` : ""}
    <details><summary>Loadout</summary><p><b>Weapons:</b> ${esc((s.weapons || []).join(", ") || "none")}</p><p><b>Systems:</b> ${esc((s.systems || []).join(", ") || "none")}</p></details>
  </article>`;
}

function injectCss() {
  if ($("#obr-table-css")) return;
  const css = document.createElement("style");
  css.id = "obr-table-css";
  css.textContent = `
#obr-link{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin:10px 0 2px;padding:8px 10px;border:1px dashed var(--rule);font:500 13px var(--fc)}
#obr-link .ol-lbl{font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--teal)}
#obr-link .ol-st{flex:1;min-width:140px;color:var(--muted)}
#obr-link .ol-hint{flex-basis:100%;color:var(--warn)}
#obr-link .ol-hint:empty{display:none}
#gm-btn{flex:none;position:sticky;left:40px;z-index:1;display:grid;place-items:center;width:34px;align-self:stretch;padding:0;border:1px solid var(--rule);background:var(--teal,#22707f);color:#f1f5f6;cursor:pointer}
#gm-btn:hover,#gm-btn:focus-visible{background:var(--rust)}
#gm-panel{position:fixed;inset:0;z-index:25;background:rgba(8,12,14,.75);display:flex;justify-content:center}
#gm-panel[hidden]{display:none}
#gm-panel .gm-in{background:var(--paper);width:100%;height:100%;display:flex;flex-direction:column;border-top:4px solid var(--teal,#22707f)}
@media(min-width:1101px){#gm-panel .gm-in{width:min(960px,100%)}}
#gm-panel .gm-head{display:flex;align-items:baseline;gap:10px;padding:12px 16px;border-bottom:1px solid var(--rule)}
#gm-panel h3{margin:0;font:700 20px var(--fd);text-transform:uppercase}
#gm-panel .gm-sub{flex:1;color:var(--muted);font:500 13px var(--fc)}
#gm-panel .gm-list{overflow:auto;padding:12px 16px 24px;display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:10px;align-content:start}
#gm-panel .gm-empty{color:var(--muted)}
.gm-card{background:var(--sheet);border:1px solid var(--rule);border-left:4px solid var(--teal,#22707f);padding:10px 12px;display:flex;flex-direction:column;gap:6px;font:500 13px var(--fb)}
.gm-card.gm-down{border-left-color:var(--rust)}
.gm-card header{display:grid;grid-template-columns:1fr auto auto;gap:0 8px;align-items:start}
.gm-card header b{font:700 18px var(--fd);text-transform:uppercase}
.gm-card header span{grid-column:1/3;color:var(--muted);font:500 13px var(--fc)}
.gm-card header em{grid-row:1;grid-column:2;align-self:start;font:600 11px var(--fc);font-style:normal;text-transform:uppercase;padding:2px 6px;border:1px solid var(--rule);color:var(--muted)}
.gm-card header em.on{color:var(--teal,#22707f);border-color:currentColor}
.gm-row{display:flex;align-items:center;gap:8px}
.gm-k{font:700 11px var(--fc);text-transform:uppercase;letter-spacing:.05em;color:var(--muted);min-width:38px}
.gm-v{font:600 13px var(--fc);min-width:64px;text-align:right}
.gm-meter{flex:1;height:10px;background:light-dark(#d6e2e6,#0c1114);position:relative;overflow:hidden}
.gm-meter span{position:absolute;inset:0 auto 0 0}
.gm-meter .hp{background:#2fb4c8}.gm-meter .heat{background:#e8913a}.gm-meter .hot{background:#ff4d2e}
.gm-pips{display:flex;gap:3px;margin-right:8px}
.gm-pips i{width:12px;height:12px;border:1.5px solid var(--rust);transform:rotate(45deg) scale(.8)}
.gm-pips i.on{background:var(--rust)}
.gm-stats{color:var(--muted);font:500 12.5px var(--fc)}
.gm-stats b{color:var(--ink,inherit);font-weight:700}
.gm-rm{grid-row:1;grid-column:3;width:24px;height:24px;display:grid;place-items:center;border:1px solid var(--rule);background:none;color:var(--muted);font:600 16px/1 var(--fc);cursor:pointer;padding:0}
.gm-rm:hover,.gm-rm:focus-visible{color:#fff;background:var(--rust);border-color:var(--rust)}
.gm-old{font-style:italic}
#gm-clear[hidden]{display:none}
.gm-chips{display:flex;flex-wrap:wrap;gap:4px}
.gm-chips span{font:600 11px var(--fc);text-transform:uppercase;padding:2px 6px;background:var(--rust);color:#fff}
.gm-card details summary{cursor:pointer;font:600 12px var(--fc);text-transform:uppercase;color:var(--teal,#22707f)}
.gm-card details p{margin:4px 0 0;font:500 12.5px var(--fb)}
`;
  document.head.appendChild(css);
}

// Always running while the room is open (manifest "background_url").
// Shows other players' rolls in the main Owlbear window as a small dice pop-up.
import OBR from "@owlbear-rodeo/sdk";
import { ROLL_CHANNEL, ROLL_POPOVER } from "./config.js";

const WIDTH = 340;
const HEIGHT = 250;

OBR.onReady(() => {
  OBR.broadcast.onMessage(ROLL_CHANNEL, async ({ data }) => {
    if (!data || typeof data !== "object") return;
    const url = new URL("roll.html", window.location.href);
    url.hash = encodeURIComponent(JSON.stringify(data));
    try {
      const [w, h] = await Promise.all([OBR.viewport.getWidth(), OBR.viewport.getHeight()]);
      await OBR.popover.close(ROLL_POPOVER).catch(() => {});
      await OBR.popover.open({
        id: ROLL_POPOVER,
        url: url.href,
        width: WIDTH,
        height: HEIGHT,
        anchorReference: "POSITION",
        anchorPosition: { left: w - 16, top: h - 16 },
        anchorOrigin: { horizontal: "RIGHT", vertical: "BOTTOM" },
        transformOrigin: { horizontal: "RIGHT", vertical: "BOTTOM" },
        hidePaper: true,
        disableClickAway: true,
        marginThreshold: 0,
      });
    } catch (e) {
      // Fall back to a plain notification if the pop-up can't open
      const who = String(data.who || data.player || "Someone");
      OBR.notification.show(`${who}: ${data.t || "Roll"} — ${data.n}`).catch(() => {});
    }
  });
});

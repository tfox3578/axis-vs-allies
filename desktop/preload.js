// two extra buttons on the main menu that only the Windows program needs
const { ipcRenderer } = require("electron");
addEventListener("DOMContentLoaded", () => {
  const nav = document.getElementById("nav"); if (!nav) return;
  const row = document.createElement("div"); row.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:6px"; nav.appendChild(row);
  const add = (t, ch, tip) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.title = tip; b.style.minWidth = "0"; b.addEventListener("click", e => { e.stopPropagation(); ipcRenderer.send(ch); }); row.appendChild(b); };
  add("Window", "full", "Switch between full screen and a window (F11)"); add("Quit", "quit", "Close the game");
});

import "../src/keyframe-lights-panel";
import { store } from "../src/store";
import { createMockHass } from "./mock-hass";

const params = new URLSearchParams(location.search);
const hass = createMockHass({ latency: Number(params.get("latency") ?? 120), log: params.has("log"), empty: params.has("empty") });

const root = document.documentElement;
const themeBtn = document.getElementById("theme") as HTMLButtonElement;
const setTheme = (dark: boolean) => {
  root.dataset.theme = dark ? "dark" : "light";
  themeBtn.textContent = dark ? "Light" : "Dark";
  hass.themes = { darkMode: dark };
};
setTheme(params.get("theme") ? params.get("theme") === "dark" : matchMedia("(prefers-color-scheme: dark)").matches);
themeBtn.addEventListener("click", () => setTheme(root.dataset.theme !== "dark"));

const panel = document.createElement("keyframe-lights-panel");
panel.hass = hass;
panel.route = { prefix: "/keyframe-lights", path: "" };
panel.panel = { component_name: "keyframe-lights-panel", url_path: "keyframe-lights", title: "Keyframe Lights" };

// Home Assistant calls a screen "narrow" below 870px.
const narrowQuery = matchMedia("(max-width: 870px)");
const applyNarrow = () => (panel.narrow = narrowQuery.matches);
applyNarrow();
narrowQuery.addEventListener("change", applyNarrow);

const flash = document.getElementById("menu-flash") as HTMLElement;
panel.addEventListener("hass-toggle-menu", () => {
  flash.hidden = false;
  setTimeout(() => (flash.hidden = true), 1200);
});

// Home Assistant opens its more-info dialog; the mock just shows which entity.
panel.addEventListener("hass-more-info", (ev) => {
  const entityId = (ev as CustomEvent<{ entityId: string }>).detail?.entityId;
  console.info("[mock] hass-more-info", entityId);
  flash.textContent = `hass-more-info: ${entityId}`;
  flash.hidden = false;
  setTimeout(() => {
    flash.hidden = true;
    flash.textContent = "hass-toggle-menu";
  }, 1800);
});

document.getElementById("root")!.append(panel);

// Handy in the console: window.mock.emitStatus(), window.mock.config, window.store
Object.assign(window, { mock: hass.mock, store });

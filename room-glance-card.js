/*
 * Room Glance – a Home Assistant card for one room (area).
 * Shows the mean temperature, how many lights are on and a soft glow when someone is there.
 * MIT licence.
 */
const VERSION = "1.2.1";

const TEXT = {
  en: {
    lightsOff: "Lights off", lightOn: "1 light on", lightsOn: (n) => `${n} lights on`, present: "someone is here",
    noArea: "Choose an area in the card editor.", missingArea: "Area not found",
    room: "Room", area: "Area", chooseArea: "Choose an area", name: "Name (optional)",
    floor: "Floor", chooseFloor: "Choose a floor", noFloor: "Choose a floor in the card editor.", missingFloor: "Floor not found", shows: "Shows",
    layout: "Layout", large: "Large", largeSub: "1.5 rows, icon on the right", compact: "Compact", compactSub: "One row",
    button: "Button", buttonSub: "Narrow, 2 rows",
    fromFloor: (a) => `From the floor ${a}`, fromFloorSub: "Change it in Home Assistant under Areas and floors", actFloor: "Show the floors", actFloorSub: "Opens areas and floors in Home Assistant",
    icon: "Icon", fromArea: (a) => `From the area ${a}`, fromAreaSub: "Change it in Home Assistant under Areas",
    ownIcon: "Own icon", ownIconSub: "Turn off Override to use the area's icon", override: "Override",
    fetched: "From the area", temperature: "Temperature", lights: "Lights", presence: "Presence",
    tempMean: (n, list) => `Mean of ${n} sensors: ${list}`, tempOne: (list) => `One sensor: ${list}`, tempNone: "No temperature sensors in this area.",
    tempSource: "Temperature to show", tempAll: "Mean of all", tempPick: "Choose sensors",
    tempPickHelp: "Tick the sensors to show. With more than one, the card shows their mean.",
    tempPickNone: "No sensor ticked: the card shows the mean of all until you tick one.",
    tempOther: "Add a sensor from another area", tempOtherPh: "Choose a temperature sensor",
    tempChosen: (n, list) => (n > 1 ? `Mean of ${n} chosen sensors: ${list}` : `Chosen sensor: ${list}`), tempNoValue: "no value",
    lightsInfo: (on, total, hidden) => `${on} of ${total} on${hidden ? ` · ${hidden} hidden not counted` : " · hidden lights are not counted"}`,
    lightsNone: "No lights in this area.",
    presenceInfo: (list) => `Glows in the theme's primary colour when one of these reports someone: ${list}`,
    presenceNone: "No motion, occupancy or presence sensors in this area.",
    someone: "Someone here", empty: "Empty",
    tapTitle: "When you tap the card", actNav: "Go to page", actNavSub: "Opens a view or section",
    actArea: "Show the area", actAreaSub: "Opens the area in Home Assistant", actLights: "Toggle lights", actLightsSub: "All visible lights in the room",
    actNone: "No action", actNoneSub: "The card only shows information", path: "Page or section", pathPh: "For example #living-room",
    more: "More actions", hold: "Hold", doubleTap: "Double tap",
  },
  nb: {
    lightsOff: "Lys av", lightOn: "1 lys på", lightsOn: (n) => `${n} lys på`, present: "noen er her",
    noArea: "Velg et område i kortets editor.", missingArea: "Fant ikke området",
    room: "Rom", area: "Område", chooseArea: "Velg et område", name: "Navn (valgfritt)",
    floor: "Etasje", chooseFloor: "Velg en etasje", noFloor: "Velg en etasje i kortets editor.", missingFloor: "Fant ikke etasjen", shows: "Viser",
    layout: "Visning", large: "Stor", largeSub: "1,5 rad, ikon til høyre", compact: "Kompakt", compactSub: "Én rad",
    button: "Knapp", buttonSub: "Smal, 2 rader",
    fromFloor: (a) => `Fra etasjen ${a}`, fromFloorSub: "Endres i Home Assistant under Områder og etasjer", actFloor: "Vis etasjene", actFloorSub: "Åpner områder og etasjer i Home Assistant",
    icon: "Ikon", fromArea: (a) => `Fra området ${a}`, fromAreaSub: "Endres i Home Assistant under Områder",
    ownIcon: "Eget ikon", ownIconSub: "Slå av «Overstyr» for å bruke områdets ikon", override: "Overstyr",
    fetched: "Hentet fra området", temperature: "Temperatur", lights: "Lys", presence: "Tilstedeværelse",
    tempMean: (n, list) => `Snitt av ${n} sensorer: ${list}`, tempOne: (list) => `Én sensor: ${list}`, tempNone: "Ingen temperatursensorer i området.",
    tempSource: "Temperatur som vises", tempAll: "Snitt av alle", tempPick: "Velg sensorer",
    tempPickHelp: "Huk av sensorene som skal vises. Velger du flere, viser kortet snittet av dem.",
    tempPickNone: "Ingen sensor er valgt: kortet viser snittet av alle til du huker av en.",
    tempOther: "Legg til en sensor fra et annet område", tempOtherPh: "Velg en temperatursensor",
    tempChosen: (n, list) => (n > 1 ? `Snitt av ${n} valgte sensorer: ${list}` : `Valgt sensor: ${list}`), tempNoValue: "ingen verdi",
    lightsInfo: (on, total, hidden) => `${on} av ${total} på${hidden ? ` · ${hidden} skjult${hidden > 1 ? "e" : ""} lys telles ikke` : " · skjulte lys telles ikke"}`,
    lightsNone: "Ingen lys i området.",
    presenceInfo: (list) => `Gløder i temaets hovedfarge når en av disse melder at noen er der: ${list}`,
    presenceNone: "Ingen bevegelses- eller tilstedeværelsessensorer i området.",
    someone: "Noen her", empty: "Tomt",
    tapTitle: "Når du trykker på kortet", actNav: "Gå til side", actNavSub: "Åpner en visning eller seksjon",
    actArea: "Vis området", actAreaSub: "Åpner området i Home Assistant", actLights: "Slå lys av/på", actLightsSub: "Alle synlige lys i rommet",
    actNone: "Ingen handling", actNoneSub: "Kortet er bare til visning", path: "Side eller seksjon", pathPh: "For eksempel #stue",
    more: "Flere handlinger", hold: "Langt trykk", doubleTap: "Dobbelttrykk",
  },
};

const PRESENCE_CLASSES = ["motion", "occupancy", "presence"];
const LEGACY_KEYS = ["scope", "accent_color", "temperature_entity", "navigation_path"];
const LAYOUTS = ["large", "compact", "button"];

function pickLang(hass) {
  const l = String(hass?.locale?.language || hass?.language || navigator.language || "en").toLowerCase();
  return /^(nb|nn|no)\b/.test(l) ? "nb" : "en";
}

function esc(v) {
  return String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function canonical(v) {
  if (Array.isArray(v)) return `[${v.map(canonical).join(",")}]`;
  if (v && typeof v === "object") return `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canonical(v[k])}`).join(",")}}`;
  return JSON.stringify(v);
}

/* Current options, also reading the older nordic-room-card options. */
function normalize(raw) {
  raw = raw && typeof raw === "object" ? raw : {};
  const out = {};
  for (const [k, v] of Object.entries(raw)) if (!LEGACY_KEYS.includes(k)) out[k] = v;
  out.layout = LAYOUTS.includes(raw.layout) ? raw.layout : "large";
  /* A card shows either one area or one floor (all areas on it). The older
     nordic-room-card picked a floor with scope: floor. */
  const floor = typeof raw.floor === "string" && raw.floor.trim() ? raw.floor.trim() : null;
  const hasArea = typeof raw.area === "string" && !!raw.area.trim();
  const useFloor = !!floor && (raw.scope === "floor" || (raw.scope !== "area" && !hasArea));
  if (useFloor) { out.floor = floor; delete out.area; }
  else {
    delete out.floor;
    if (typeof raw.area !== "string" || !raw.area.trim()) delete out.area; else out.area = raw.area.trim();
  }
  /* temperature: the sensors to show (their mean). Left out: every temperature
     sensor in the area or on the floor. The older card used temperature_entity. */
  const temps = [].concat(raw.temperature ?? raw.temperature_entity ?? [])
    .filter((v) => typeof v === "string" && v.trim()).map((v) => v.trim());
  if (temps.length) out.temperature = [...new Set(temps)]; else delete out.temperature;
  if (!raw.name) delete out.name;
  if (!raw.icon) delete out.icon;
  if (!raw.tap_action && typeof raw.navigation_path === "string" && raw.navigation_path.trim()) {
    out.tap_action = { action: "navigate", navigation_path: raw.navigation_path.trim() };
  }
  return out;
}

const cache = new WeakMap();

/* Everything the card shows for one area, found from the entity and device registries. */
function areaEntities(hass, areaId) {
  const ents = hass?.entities;
  if (!ents || !areaId) return { temps: [], lights: [], hiddenLights: [], presence: [] };
  let byArea = cache.get(ents);
  if (!byArea || byArea.devices !== hass.devices) {
    byArea = { devices: hass.devices, map: new Map() };
    cache.set(ents, byArea);
  }
  if (byArea.map.has(areaId)) return byArea.map.get(areaId);
  const temps = [], lights = [], hiddenLights = [], presence = [];
  for (const e of Object.values(ents)) {
    const area = e.area_id || hass.devices?.[e.device_id]?.area_id;
    if (area !== areaId) continue;
    const id = e.entity_id;
    const domain = id.split(".")[0];
    const technical = e.entity_category === "diagnostic" || e.entity_category === "config";
    if (domain === "light" && !technical) (e.hidden ? hiddenLights : lights).push(id);
    else if (domain === "sensor" && !technical) temps.push(id);
    else if (domain === "binary_sensor" && !technical) presence.push(id);
  }
  const res = { temps, lights, hiddenLights, presence };
  byArea.map.set(areaId, res);
  return res;
}

/* What the card shows: one area, or every area on one floor. */
function resolveTarget(hass, cfg) {
  if (cfg.floor) {
    const floor = hass?.floors?.[cfg.floor];
    if (!floor) return { kind: "floor", id: cfg.floor, missing: true };
    const areaIds = Object.values(hass.areas || {}).filter((a) => a.floor_id === cfg.floor).map((a) => a.area_id);
    const level = Number.isInteger(floor.level) && floor.level >= -1 && floor.level <= 3 ? floor.level : null;
    const levelIcon = level == null ? null : level < 0 ? "mdi:home-floor-negative-1" : `mdi:home-floor-${level}`;
    return { kind: "floor", id: cfg.floor, name: floor.name, icon: floor.icon || levelIcon || "mdi:home-outline", areaIds };
  }
  if (cfg.area) {
    const area = hass?.areas?.[cfg.area];
    if (!area) return { kind: "area", id: cfg.area, missing: true };
    return { kind: "area", id: cfg.area, name: area.name, icon: area.icon || "mdi:home-outline", areaIds: [cfg.area] };
  }
  return null;
}

const isTempSensor = (s) => s?.attributes?.device_class === "temperature";
const hasNumber = (s) => !!s && s.state !== "" && s.state != null && Number.isFinite(Number(s.state));

/* chosen: sensors picked in the editor. Without them, every temperature sensor in the areas. */
function roomState(hass, areaIds, chosen) {
  const ids = { temps: [], lights: [], hiddenLights: [], presence: [] };
  for (const areaId of [].concat(areaIds || [])) {
    const one = areaEntities(hass, areaId);
    for (const k of Object.keys(ids)) ids[k].push(...one[k]);
  }
  const st = hass.states;
  const areaTemps = ids.temps.map((id) => st[id]).filter(isTempSensor);
  const picked = [].concat(chosen || []).filter(Boolean);
  const temps = picked.length
    ? picked.map((id) => st[id]).filter(hasNumber)
    : areaTemps.filter(hasNumber);
  /* Light groups would count their members twice. */
  const lights = ids.lights.map((id) => st[id]).filter((s) => s && !Array.isArray(s.attributes?.entity_id));
  const presence = ids.presence.map((id) => st[id]).filter((s) => s && PRESENCE_CLASSES.includes(s.attributes?.device_class));
  const values = temps.map((s) => Number(s.state));
  return {
    temps, areaTemps, picked: picked.length > 0, lights, presence, hiddenLights: ids.hiddenLights.length,
    temp: values.length ? values.reduce((a, b) => a + b, 0) / values.length : null,
    lightsOn: lights.filter((s) => s.state === "on"),
    someone: presence.some((s) => s.state === "on"),
  };
}

function fmtTemp(hass, v) {
  if (v == null) return "";
  const lang = hass?.locale?.language || hass?.language || "en";
  return `${new Intl.NumberFormat(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(v)}°`;
}

/* Home Assistant page for the card's area, or the areas and floors overview for a floor. */
function targetPath(cfg) {
  if (cfg.floor) return "/config/areas/dashboard";
  return cfg.area ? `/config/areas/area/${cfg.area}` : "";
}

function lightText(t, n) {
  return n === 0 ? t.lightsOff : n === 1 ? t.lightOn : t.lightsOn(n);
}

const CARD_CSS = `
:host{display:block;height:100%}
ha-card{position:relative;overflow:hidden;height:100%;box-sizing:border-box;display:flex;align-items:center;gap:12px;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;transition:transform .12s ease}
ha-card.large{min-height:88px;padding:11px 12px 11px 14px}
ha-card.compact{min-height:56px;padding:0 12px 0 14px}
ha-card.button{min-height:120px;padding:12px 12px 11px 13px;flex-direction:column;align-items:flex-start;justify-content:space-between;gap:6px}
ha-card.click{cursor:pointer}
ha-card.click:active{transform:scale(.98)}
ha-card:focus-visible{outline:2px solid var(--primary-color);outline-offset:2px}
.glow{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .7s ease}
.large .glow{background:radial-gradient(130% 150% at 0% 0%,color-mix(in srgb,var(--primary-color) 22%,transparent) 0%,transparent 62%)}
.compact .glow{background:radial-gradient(60% 220% at 0% 0%,color-mix(in srgb,var(--primary-color) 22%,transparent) 0%,transparent 65%)}
.button .glow{background:radial-gradient(160% 110% at 0% 0%,color-mix(in srgb,var(--primary-color) 24%,transparent) 0%,transparent 62%)}
.here .glow{opacity:1}
.text{position:relative;flex:1;min-width:0;display:flex;flex-direction:column;justify-content:center;gap:3px}
.top{display:flex;align-items:baseline;gap:8px;min-width:0}
/* One type scale and one icon size for every layout. */
.name{font-size:15px;line-height:20px;font-weight:500;color:var(--primary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.temp{font-size:14px;line-height:20px;font-variant-numeric:tabular-nums;flex-shrink:0;color:var(--secondary-text-color)}
.lights{font-size:12px;line-height:16px;color:var(--secondary-text-color)}
/* large: text starts top left, the icon stays centred on the right */
.large .text{align-self:stretch;justify-content:flex-start}
.compact .text{gap:0}
/* button: icon centred in the space above the text */
.button .text{flex:0 0 auto;width:100%;justify-content:flex-end;gap:0}
.button .temp{line-height:18px}
.button .lights{margin-top:5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.button ha-icon{order:-1;flex:1;align-self:stretch;display:flex;align-items:center;justify-content:center}
.on .lights{color:var(--primary-text-color);font-weight:500}
ha-icon{position:relative;flex-shrink:0;--mdc-icon-size:32px;color:color-mix(in srgb,var(--primary-text-color) 22%,transparent);transition:color .35s ease}
.on ha-icon{color:var(--state-light-active-color,var(--amber-color,#ffc107))}
.msg{padding:0 16px;font-size:14px;color:var(--secondary-text-color)}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}
`;

class RoomGlanceCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._sig = "";
    this._holdTimer = null;
    this._tapTimer = null;
  }

  static getConfigElement() { return document.createElement("room-glance-card-editor"); }

  static getStubConfig(hass) {
    const area = Object.keys(hass?.areas || {})[0];
    return area ? { area, layout: "large" } : { layout: "large" };
  }

  setConfig(config) {
    if (!config || typeof config !== "object") throw new Error("Invalid configuration");
    this._config = normalize(config);
    this._sig = "";
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._render();
  }

  getCardSize() { return this._config?.layout === "compact" ? 1 : this._config?.layout === "button" ? 3 : 2; }

  getGridOptions() {
    const layout = this._config?.layout;
    if (layout === "compact") return { columns: 6, rows: 1, min_columns: 3, min_rows: 1 };
    if (layout === "button") return { columns: 3, rows: 2, min_columns: 2, min_rows: 2 };
    return { columns: 6, rows: 1.5, min_columns: 3, min_rows: 1 };
  }

  get _t() { return TEXT[pickLang(this._hass)]; }

  _action(kind) {
    const c = this._config;
    const a = c?.[`${kind}_action`];
    if (a && typeof a === "object" && a.action) return a;
    return { action: "none" };
  }

  _clickable() {
    return ["tap", "hold", "double_tap"].some((k) => this._action(k).action !== "none");
  }

  _render() {
    if (!this._config || !this._hass) return;
    const t = this._t;
    const c = this._config;
    const target = resolveTarget(this._hass, c);
    let sig, html;
    if (!target || target.missing) {
      const msg = !target ? t.noArea
        : target.kind === "floor" ? `${t.missingFloor}: ${target.id}` : `${t.missingArea}: ${target.id}`;
      sig = canonical(["msg", msg, c.layout]);
      html = `<ha-card class="${c.layout}"><div class="msg">${esc(msg)}</div></ha-card>`;
    } else {
      const r = roomState(this._hass, target.areaIds, c.temperature);
      const name = c.name || target.name;
      const icon = c.icon || target.icon;
      const temp = fmtTemp(this._hass, r.temp);
      const nOn = r.lightsOn.length;
      const lights = r.lights.length ? lightText(t, nOn) : "";
      const click = this._clickable();
      const cls = [c.layout, nOn ? "on" : "", r.someone ? "here" : "", click ? "click" : ""].filter(Boolean).join(" ");
      const label = [name, temp, lights, r.someone ? t.present : ""].filter(Boolean).join(", ");
      sig = canonical([cls, name, icon, temp, lights, label]);
      const body = c.layout === "button"
        ? `<div class="text"><span class="name">${esc(name)}</span>${temp ? `<span class="temp">${esc(temp)}</span>` : ""}
           ${lights ? `<span class="lights">${esc(lights)}</span>` : ""}</div>`
        : c.layout === "compact"
        ? `<div class="text"><span class="name">${esc(name)}</span>${lights ? `<span class="lights">${esc(lights)}</span>` : ""}</div>
           ${temp ? `<span class="temp">${esc(temp)}</span>` : ""}`
        : `<div class="text"><span class="top"><span class="name">${esc(name)}</span>${temp ? `<span class="temp">${esc(temp)}</span>` : ""}</span>
           ${lights ? `<span class="lights">${esc(lights)}</span>` : ""}</div>`;
      html = `<ha-card class="${cls}" ${click ? 'role="button" tabindex="0"' : ""} aria-label="${esc(label)}">
        <span class="glow" aria-hidden="true"></span>${body}<ha-icon icon="${esc(icon)}" aria-hidden="true"></ha-icon></ha-card>`;
    }
    if (sig === this._sig) return;
    this._sig = sig;
    const hadFocus = this.shadowRoot.activeElement?.tagName === "HA-CARD";
    this.shadowRoot.innerHTML = `<style>${CARD_CSS}</style>${html}`;
    this._bind(this.shadowRoot.querySelector("ha-card"));
    if (hadFocus) this.shadowRoot.querySelector("ha-card")?.focus({ preventScroll: true });
  }

  _bind(card) {
    if (!card || !card.classList.contains("click")) return;
    let start = null, held = false;
    const clearHold = () => { clearTimeout(this._holdTimer); this._holdTimer = null; };
    card.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      start = { x: e.clientX, y: e.clientY };
      held = false;
      if (this._action("hold").action !== "none") {
        this._holdTimer = setTimeout(() => { held = true; this._run("hold"); }, 500);
      }
    });
    card.addEventListener("pointermove", (e) => {
      if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10) { clearHold(); start = null; }
    });
    card.addEventListener("pointercancel", () => { clearHold(); start = null; });
    card.addEventListener("pointerleave", () => { clearHold(); });
    card.addEventListener("pointerup", () => {
      clearHold();
      if (!start || held) { start = null; return; }
      start = null;
      this._tap();
    });
    card.addEventListener("contextmenu", (e) => { if (this._action("hold").action !== "none") e.preventDefault(); });
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); this._run("tap"); }
    });
  }

  _tap() {
    if (this._action("double_tap").action === "none") { this._run("tap"); return; }
    if (this._tapTimer) {
      clearTimeout(this._tapTimer);
      this._tapTimer = null;
      this._run("double_tap");
    } else {
      this._tapTimer = setTimeout(() => { this._tapTimer = null; this._run("tap"); }, 250);
    }
  }

  async _run(kind) {
    const a = this._action(kind);
    if (a.action === "none" || !this._hass) return;
    this.dispatchEvent(new CustomEvent("haptic", { detail: "light", bubbles: true, composed: true }));
    if (a.action === "toggle-lights") {
      const r = roomState(this._hass, resolveTarget(this._hass, this._config)?.areaIds || []);
      const on = r.lightsOn.map((s) => s.entity_id);
      const ids = on.length ? on : r.lights.map((s) => s.entity_id);
      if (!ids.length) return;
      try {
        await this._hass.callService("light", on.length ? "turn_off" : "turn_on", { entity_id: ids });
      } catch (err) {
        this.dispatchEvent(new CustomEvent("hass-notification", { detail: { message: String(err?.message || err) }, bubbles: true, composed: true }));
      }
      return;
    }
    const cfg = { tap_action: this._action("tap"), hold_action: this._action("hold"), double_tap_action: this._action("double_tap") };
    this.dispatchEvent(new CustomEvent("hass-action", { detail: { config: cfg, action: kind }, bubbles: true, composed: true }));
  }
}

/* ---------------------------------------------------------------- editor */

const EDITOR_CSS = `
:host{display:block;color:var(--primary-text-color)}
*{box-sizing:border-box}
button{font:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
button:focus-visible,input:focus-visible,select:focus-visible,summary:focus-visible{outline:2px solid var(--primary-color);outline-offset:1px}
.sec{padding:4px 0 18px}
.sec + .sec{border-top:1px solid var(--divider-color);padding-top:16px}
h3{margin:0 0 10px;font-size:14px;font-weight:500}
.field{display:flex;flex-direction:column;gap:5px;margin-top:12px}
h3 + .field{margin-top:0}
.field > span{font-size:12px;color:var(--secondary-text-color)}
input[type=text],select{width:100%;min-height:44px;padding:0 12px;border:0;border-bottom:1px solid var(--secondary-text-color);border-radius:6px 6px 0 0;background:color-mix(in srgb,var(--primary-text-color) 6%,transparent);color:var(--primary-text-color);font:inherit;font-size:14px}
select option{background:var(--card-background-color,#fff);color:var(--primary-text-color)}
input[type=text]:focus,select:focus{outline:none;border-bottom:2px solid var(--primary-color)}
.opts{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.opt{min-height:52px;padding:8px 12px;border-radius:10px;border:1px solid var(--divider-color);background:transparent;display:flex;align-items:center;gap:10px;cursor:pointer;text-align:left}
.opt[aria-checked="true"]{border-color:var(--primary-color);box-shadow:inset 0 0 0 1px var(--primary-color);background:color-mix(in srgb,var(--primary-color) 6%,transparent)}
.opt ha-icon{--mdc-icon-size:20px;color:var(--secondary-text-color);flex-shrink:0}
.opt[aria-checked="true"] ha-icon{color:var(--primary-color)}
.opt b{display:block;font-size:14px;font-weight:500}
.opt small{display:block;font-size:12px;color:var(--secondary-text-color)}
.opts.three{grid-template-columns:repeat(3,minmax(0,1fr))}
.opts.three .opt{flex-direction:column;align-items:flex-start;gap:6px}
.seg{display:grid;grid-template-columns:1fr 1fr;gap:2px;padding:2px;border-radius:9px;background:color-mix(in srgb,var(--primary-text-color) 7%,transparent)}
.seg button{min-height:36px;border:0;border-radius:7px;background:transparent;font-size:13px;cursor:pointer}
.seg button[aria-checked="true"]{background:var(--card-background-color,#fff);box-shadow:0 1px 3px rgba(0,0,0,.18);font-weight:500}
.iconrow{display:flex;align-items:center;gap:12px}
.tile{width:40px;height:40px;border-radius:10px;display:grid;place-items:center;background:color-mix(in srgb,var(--primary-text-color) 7%,transparent);flex-shrink:0}
.tile ha-icon{--mdc-icon-size:22px}
.grow{flex:1;min-width:0;display:flex;flex-direction:column}
.grow b{font-size:14px;font-weight:400}
.grow small{font-size:12px;color:var(--secondary-text-color)}
.lbl{font-size:13px;color:var(--secondary-text-color)}
input[role=switch]{appearance:none;-webkit-appearance:none;margin:0;flex-shrink:0;width:40px;height:22px;border-radius:11px;background:color-mix(in srgb,var(--primary-text-color) 25%,transparent);position:relative;cursor:pointer;transition:background-color .18s ease}
input[role=switch]::after{content:"";position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.3);transition:transform .18s ease}
input[role=switch]:checked{background:var(--primary-color)}
input[role=switch]:checked::after{transform:translateX(18px)}
.facts{border:1px solid var(--divider-color);border-radius:12px}
.fact{display:flex;gap:12px;padding:12px 14px}
.fact + .fact{border-top:1px solid var(--divider-color)}
.fact > ha-icon{--mdc-icon-size:18px;color:var(--secondary-text-color);flex-shrink:0;margin-top:1px}
.fact .grow b{font-weight:500}
.fact .grow small{line-height:1.45}
.fact .val{font-size:14px;font-variant-numeric:tabular-nums;white-space:nowrap}
details{margin-top:12px}
summary{cursor:pointer;font-size:14px;color:var(--primary-color);padding:6px 0;list-style:none}
summary::-webkit-details-marker{display:none}
summary::before{content:"▸ ";display:inline-block;transition:transform .15s ease}
details[open] summary::before{transform:rotate(90deg)}
.muted{font-size:13px;color:var(--secondary-text-color);margin:0}
ha-icon-picker,ha-form{display:block;margin-top:12px}
.temppick{margin-top:4px}
.temppick .help{margin-top:10px}
.checks{margin-top:10px}
.check{display:flex;align-items:center;gap:12px;min-height:52px;padding:8px 14px;cursor:pointer}
.check + .check{border-top:1px solid var(--divider-color)}
.check input{width:18px;height:18px;margin:0;flex-shrink:0;accent-color:var(--primary-color);cursor:pointer}
.check .grow b{font-weight:400;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.check .grow small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.check .val{font-size:14px;font-variant-numeric:tabular-nums;white-space:nowrap;color:var(--secondary-text-color)}
`;

function el(tag, opts = {}, kids = []) {
  const n = document.createElement(tag);
  if (opts.cls) n.className = opts.cls;
  if (opts.text != null) n.textContent = opts.text;
  if (opts.html != null) n.innerHTML = opts.html;
  for (const [k, v] of Object.entries(opts.attrs || {})) if (v !== undefined && v !== null && v !== false) n.setAttribute(k, v === true ? "" : v);
  for (const [k, v] of Object.entries(opts.props || {})) n[k] = v;
  for (const [k, v] of Object.entries(opts.on || {})) n.addEventListener(k, v);
  for (const c of [].concat(kids)) if (c) n.append(c);
  return n;
}
const icon = (name) => el("ha-icon", { attrs: { icon: name } });

class RoomGlanceCardEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._emitted = null;
    this._overrideOpen = false;
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (first && this._config) this._render();
    for (const p of this.shadowRoot.querySelectorAll("ha-icon-picker,ha-form")) p.hass = hass;
  }

  setConfig(config) {
    const next = normalize(config);
    const same = this._config && canonical(next) === this._emitted;
    this._config = next;
    if (!same) this._render();
  }

  get _t() { return TEXT[pickLang(this._hass)]; }

  _update(fn, rerender = true) {
    fn(this._config);
    this._config = normalize(this._config);
    this._emitted = canonical(this._config);
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this._config }, bubbles: true, composed: true }));
    if (rerender) this._render();
  }

  _render() {
    if (!this._config || !this._hass) return;
    const t = this._t;
    const focusId = this.shadowRoot.activeElement?.dataset?.focus;
    this.shadowRoot.innerHTML = `<style>${EDITOR_CSS}</style>`;
    this.shadowRoot.append(this._roomSection(t), this._iconSection(t), this._factsSection(t), this._actionSection(t));
    if (focusId) this.shadowRoot.querySelector(`[data-focus="${CSS.escape(focusId)}"]`)?.focus();
  }

  _roomSection(t) {
    const c = this._config;
    const kind = c.floor ? "floor" : c.area ? "area" : this._kind || "area";
    const floors = this._hass.floors || {};
    /* "Show the area/floor" follows the card's target: when the area or floor
       changes (or is cleared while switching between the two), the tap action
       moves along instead of pointing at the old one. */
    const retarget = (x, apply) => {
      const old = targetPath(x);
      const tap = x.tap_action;
      const follows = tap?.action === "navigate"
        && ((old && tap.navigation_path === old) || (this._tapFollows && !tap.navigation_path));
      apply();
      if (follows) {
        const path = targetPath(x);
        x.tap_action = { action: "navigate", navigation_path: path };
        this._tapFollows = !path;
      }
    };
    let sel;
    if (kind === "floor") {
      const list = Object.values(floors).sort((a, b) => (a.level ?? 0) - (b.level ?? 0) || a.name.localeCompare(b.name));
      sel = el("select", {
        attrs: { "data-focus": "floor" },
        on: { change: (e) => this._update((x) => retarget(x, () => { x.floor = e.target.value; delete x.area; })) },
      }, [el("option", { text: t.chooseFloor, props: { value: "" } }), ...list.map((f) => el("option", { text: f.name, props: { value: f.floor_id } }))]);
      if (c.floor && !floors[c.floor]) sel.append(el("option", { text: c.floor, props: { value: c.floor } }));
      sel.value = c.floor || "";
    } else {
      const areas = Object.values(this._hass.areas || {}).sort((a, b) => a.name.localeCompare(b.name));
      sel = el("select", {
        attrs: { "data-focus": "area" },
        on: { change: (e) => this._update((x) => retarget(x, () => { x.area = e.target.value; delete x.floor; })) },
      }, [
        el("option", { text: t.chooseArea, props: { value: "" } }),
        ...areas.map((a) => el("option", { text: a.floor_id && floors[a.floor_id] ? `${a.name} · ${floors[a.floor_id].name}` : a.name, props: { value: a.area_id } })),
      ]);
      if (c.area && !this._hass.areas?.[c.area]) sel.append(el("option", { text: c.area, props: { value: c.area } }));
      sel.value = c.area || "";
    }
    const target = resolveTarget(this._hass, c);
    const seg = el("div", { cls: "seg", attrs: { role: "radiogroup", "aria-label": t.shows } }, [["area", t.area], ["floor", t.floor]].map(([k, label]) => el("button", {
      text: label, attrs: { type: "button", role: "radio", "aria-checked": String(kind === k), "data-focus": `kind-${k}` },
      on: { click: () => {
        if (kind === k) return;
        this._kind = k;
        if (c.area || c.floor) this._update((x) => retarget(x, () => { delete x.area; delete x.floor; }));
        else this._render();
      } },
    })));
    const layout = (value, label, sub, ic) => el("button", {
      cls: "opt", attrs: { type: "button", role: "radio", "aria-checked": String(c.layout === value), "data-focus": `layout-${value}` },
      on: { click: () => { if (c.layout !== value) this._update((x) => { x.layout = value; }); } },
    }, [icon(ic), el("span", {}, [el("b", { text: label }), el("small", { text: sub })])]);
    return el("section", { cls: "sec" }, [
      el("h3", { text: t.room }),
      el("div", { cls: "field" }, [el("span", { text: t.shows }), seg]),
      el("label", { cls: "field" }, [el("span", { text: kind === "floor" ? t.floor : t.area }), sel]),
      el("label", { cls: "field" }, [el("span", { text: t.name }), el("input", {
        attrs: { type: "text", placeholder: target?.name || "", "data-focus": "name" }, props: { value: c.name || "" },
        on: { input: (e) => this._update((x) => { x.name = e.target.value; }, false) },
      })]),
      el("div", { cls: "field" }, [el("span", { text: t.layout }), el("div", { cls: "opts three", attrs: { role: "radiogroup", "aria-label": t.layout } }, [
        layout("large", t.large, t.largeSub, "mdi:card-outline"),
        layout("compact", t.compact, t.compactSub, "mdi:minus-box-outline"),
        layout("button", t.button, t.buttonSub, "mdi:square-rounded-outline"),
      ])]),
    ]);
  }
  _iconSection(t) {
    const c = this._config;
    const target = resolveTarget(this._hass, c);
    const override = !!c.icon || this._overrideOpen;
    const shown = c.icon || target?.icon || "mdi:home-outline";
    const kids = [
      el("h3", { text: t.icon }),
      el("div", { cls: "iconrow" }, [
        el("span", { cls: "tile" }, [icon(shown)]),
        el("span", { cls: "grow" }, [
          el("b", { text: override ? t.ownIcon : target?.kind === "floor" ? t.fromFloor(target?.name || "–") : t.fromArea(target?.name || "–") }),
          el("small", { text: override ? t.ownIconSub : target?.kind === "floor" ? t.fromFloorSub : t.fromAreaSub }),
        ]),
        el("span", { cls: "lbl", text: t.override }),
        el("input", {
          attrs: { type: "checkbox", role: "switch", "aria-label": t.override, "data-focus": "override" }, props: { checked: override },
          on: { change: (e) => {
            this._overrideOpen = e.target.checked;
            if (!e.target.checked) this._update((x) => { delete x.icon; });
            else this._render();
          } },
        }),
      ]),
    ];
    if (override) {
      kids.push(customElements.get("ha-icon-picker")
        ? el("ha-icon-picker", {
          props: { hass: this._hass, value: c.icon || "", label: t.icon, placeholder: target?.icon || "mdi:home-outline" },
          on: { "value-changed": (e) => this._update((x) => { x.icon = e.detail.value || undefined; }) },
        })
        : el("label", { cls: "field" }, [el("span", { text: t.icon }), el("input", {
          attrs: { type: "text", placeholder: target?.icon || "mdi:home-outline", "data-focus": "icon" }, props: { value: c.icon || "" },
          on: { change: (e) => this._update((x) => { x.icon = e.target.value.trim() || undefined; }) },
        })]));
    }
    return el("section", { cls: "sec" }, kids);
  }

  _factsSection(t) {
    const c = this._config;
    const target = resolveTarget(this._hass, c);
    if (!target || target.missing) return el("section", { cls: "sec" }, [el("h3", { text: t.fetched }), el("p", { cls: "muted", text: (target?.kind || this._kind) === "floor" ? t.noFloor : t.noArea })]);
    const r = roomState(this._hass, target.areaIds, c.temperature);
    const nm = (s) => s.attributes?.friendly_name || s.entity_id;
    const list = r.temps.map((s) => `${nm(s)} ${fmtTemp(this._hass, Number(s.state))}`).join(" · ");
    const fact = (ic, title, text, val) => el("div", { cls: "fact" }, [
      icon(ic), el("span", { cls: "grow" }, [el("b", { text: title }), el("small", { text })]), el("span", { cls: "val", text: val }),
    ]);
    const tempText = r.picked
      ? (r.temps.length ? t.tempChosen(r.temps.length, list) : t.tempNone)
      : !r.temps.length ? t.tempNone : r.temps.length > 1 ? t.tempMean(r.temps.length, list) : t.tempOne(list);
    return el("section", { cls: "sec" }, [
      el("h3", { text: t.fetched }),
      el("div", { cls: "facts" }, [
        fact("mdi:thermometer", t.temperature, tempText, fmtTemp(this._hass, r.temp)),
        fact("mdi:lightbulb-outline", t.lights,
          r.lights.length ? t.lightsInfo(r.lightsOn.length, r.lights.length, r.hiddenLights) : t.lightsNone,
          r.lights.length ? `${r.lightsOn.length}/${r.lights.length}` : ""),
        fact("mdi:account-outline", t.presence,
          r.presence.length ? t.presenceInfo(r.presence.map(nm).join(", ")) : t.presenceNone,
          r.presence.length ? (r.someone ? t.someone : t.empty) : ""),
      ]),
      this._tempPicker(t, r),
    ]);
  }

  /* Which temperature the card shows: the mean of every sensor in the area or
     floor, or only the sensors ticked here (also from other areas). */
  _tempPicker(t, r) {
    const c = this._config;
    const chosen = c.temperature || [];
    const pick = chosen.length > 0 || this._tempPickOpen;
    const st = this._hass.states || {};
    const nm = (id) => st[id]?.attributes?.friendly_name || id;
    const value = (id) => (hasNumber(st[id]) ? fmtTemp(this._hass, Number(st[id].state)) : t.tempNoValue);
    const setChosen = (ids) => { this._tempPickOpen = true; this._update((x) => { x.temperature = ids; }); };
    const seg = el("div", { cls: "seg", attrs: { role: "radiogroup", "aria-label": t.tempSource } }, [["all", t.tempAll], ["pick", t.tempPick]].map(([k, label]) => el("button", {
      text: label, attrs: { type: "button", role: "radio", "aria-checked": String((k === "pick") === pick), "data-focus": `temp-${k}` },
      on: { click: () => {
        if ((k === "pick") === pick) return;
        this._tempPickOpen = k === "pick";
        if (k === "all") this._update((x) => { delete x.temperature; });
        else this._render();
      } },
    })));
    const kids = [el("div", { cls: "field" }, [el("span", { text: t.tempSource }), seg])];
    if (pick) {
      /* The area's own sensors first, then any chosen from elsewhere. */
      const ids = [...new Set([...r.areaTemps.map((s) => s.entity_id), ...chosen])];
      const rows = ids.map((id) => el("label", { cls: "check" }, [
        el("input", {
          attrs: { type: "checkbox", "data-focus": `temp-${id}` }, props: { checked: chosen.includes(id) },
          on: { change: (e) => setChosen(e.target.checked ? [...chosen, id] : chosen.filter((x) => x !== id)) },
        }),
        el("span", { cls: "grow" }, [el("b", { text: nm(id) }), el("small", { text: id })]),
        el("span", { cls: "val", text: value(id) }),
      ]));
      const others = Object.values(st)
        .filter((s) => s.entity_id.startsWith("sensor.") && isTempSensor(s) && !ids.includes(s.entity_id))
        .sort((a, b) => nm(a.entity_id).localeCompare(nm(b.entity_id)));
      const add = el("select", {
        attrs: { "data-focus": "temp-add", "aria-label": t.tempOther },
        on: { change: (e) => { if (e.target.value) setChosen([...chosen, e.target.value]); } },
      }, [el("option", { text: t.tempOtherPh, props: { value: "" } }),
        ...others.map((s) => el("option", { text: `${nm(s.entity_id)} · ${value(s.entity_id)}`, props: { value: s.entity_id } }))]);
      kids.push(
        el("p", { cls: "muted help", text: chosen.length ? t.tempPickHelp : t.tempPickNone }),
        rows.length ? el("div", { cls: "facts checks" }, rows) : null,
        others.length ? el("label", { cls: "field" }, [el("span", { text: t.tempOther }), add]) : null,
      );
    }
    return el("div", { cls: "temppick" }, kids);
  }

  _actionSection(t) {
    const c = this._config;
    const tap = c.tap_action || { action: "none" };
    const areaPath = targetPath(c);
    const kind = tap.action === "toggle-lights" ? "lights"
      : tap.action === "navigate" && tap.navigation_path && tap.navigation_path === areaPath ? "area"
      : tap.action === "navigate" ? "nav"
      : tap.action === "none" ? "none" : "other";
    const set = (k) => this._update((x) => {
      if (k === "nav") x.tap_action = { action: "navigate", navigation_path: kind === "nav" ? tap.navigation_path : "" };
      else if (k === "area") x.tap_action = { action: "navigate", navigation_path: targetPath(x) };
      else if (k === "lights") x.tap_action = { action: "toggle-lights" };
      else x.tap_action = { action: "none" };
    });
    const opt = (k, ic, label, sub) => el("button", {
      cls: "opt", attrs: { type: "button", role: "radio", "aria-checked": String(kind === k), "data-focus": `act-${k}` },
      on: { click: () => { if (kind !== k) set(k); } },
    }, [icon(ic), el("span", {}, [el("b", { text: label }), el("small", { text: sub })])]);
    const kids = [
      el("h3", { text: t.tapTitle }),
      el("div", { cls: "opts", attrs: { role: "radiogroup", "aria-label": t.tapTitle } }, [
        opt("nav", "mdi:arrow-right", t.actNav, t.actNavSub),
        c.floor ? opt("area", "mdi:information-outline", t.actFloor, t.actFloorSub) : opt("area", "mdi:information-outline", t.actArea, t.actAreaSub),
        opt("lights", "mdi:lightbulb-group-outline", t.actLights, t.actLightsSub),
        opt("none", "mdi:cancel", t.actNone, t.actNoneSub),
      ]),
    ];
    if (kind === "nav") {
      kids.push(el("label", { cls: "field" }, [el("span", { text: t.path }), el("input", {
        attrs: { type: "text", placeholder: t.pathPh, "data-focus": "path" }, props: { value: tap.navigation_path || "" },
        on: { input: (e) => this._update((x) => { x.tap_action = { action: "navigate", navigation_path: e.target.value }; }, false) },
      })]));
    }
    if (customElements.get("ha-form")) {
      const form = el("ha-form", {
        props: {
          hass: this._hass,
          data: { hold_action: c.hold_action, double_tap_action: c.double_tap_action },
          schema: [
            { name: "hold_action", selector: { ui_action: {} } },
            { name: "double_tap_action", selector: { ui_action: {} } },
          ],
          computeLabel: (s) => (s.name === "hold_action" ? t.hold : t.doubleTap),
        },
        on: { "value-changed": (e) => {
          e.stopPropagation();
          const v = e.detail.value || {};
          this._update((x) => {
            for (const k of ["hold_action", "double_tap_action"]) { if (v[k]) x[k] = v[k]; else delete x[k]; }
          }, false);
        } },
      });
      const det = el("details", {}, [el("summary", { text: t.more }), form]);
      if (c.hold_action || c.double_tap_action) det.open = true;
      kids.push(det);
    }
    return el("section", { cls: "sec" }, kids);
  }
}

if (!customElements.get("room-glance-card")) customElements.define("room-glance-card", RoomGlanceCard);
if (!customElements.get("room-glance-card-editor")) customElements.define("room-glance-card-editor", RoomGlanceCardEditor);

window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === "room-glance-card")) {
  window.customCards.push({
    type: "room-glance-card",
    name: "Room Glance",
    description: "One room at a glance: mean temperature, lights on and a soft glow when someone is there.",
    preview: true,
    documentationURL: "https://github.com/sonkarlsen/Room-Glance",
  });
}

console.info(`%c ROOM-GLANCE %c ${VERSION} `, "color:#fff;background:#03a9f4;font-weight:600", "color:#03a9f4;background:transparent");

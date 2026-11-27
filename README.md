# Room Glance

A calm Home Assistant card for one room or one floor. Pick an area or a floor and the card shows the mean temperature, how many lights are on and a soft glow when someone is there. Comes in three sizes: large, compact and button.

![Room Glance in a light theme: four large room cards and two compact ones](images/screenshot-light.png)

English and Norwegian (bokmål). [Norsk nedenfor](#norsk).

- **Everything from the area or floor.** Choose a Home Assistant area, or a floor to cover all the areas on it. The card finds the sensors and lights, also through the area of each device. No entity lists to keep up to date.
- **Mean temperature** of all temperature sensors in the area. Diagnostic sensors, such as the chip temperature of a smart plug, are left out. Or choose the sensors yourself, also from other areas.
- **Lights on.** Counts the lights that are on. Hidden lights and light groups are not counted, so no light is counted twice.
- **The icon lights up.** The area's icon gets your theme's colour for lights on when at least one light is on. You can choose another icon.
- **Soft glow for presence.** When a motion, occupancy or presence sensor in the area reports someone, a soft glow in your theme's primary colour fades in from the top left corner.
- **Three layouts.** Large is 1.5 rows with the icon on the right. Compact is one row. Button is narrow and two rows tall, with the icon on top.
- **Tap actions.** Go to a page or section, show the area, turn the room's lights off and on, or nothing. Hold and double tap can use any Home Assistant action.
- All colours come from your theme, in light and dark mode. Language follows your Home Assistant profile.

![Four button cards and two floor cards](images/buttons-and-floors.png)

| Dark theme | Visual editor |
|---|---|
| ![Room Glance in a dark theme](images/screenshot-dark.png) | ![The visual editor](images/editor.png) |

## Install

**HACS (recommended)**

1. In HACS, open **⋮ → Custom repositories** and add `https://github.com/sonkarlsen/Room-Glance` with type **Dashboard**.
2. Install **Room Glance**.
3. Reload the browser. In the companion app: **Settings → Companion app → Debugging → Reset frontend cache**.

**Manual**

1. Copy `room-glance-card.js` to `/config/www/`.
2. Under **Settings → Dashboards → ⋮ → Resources**, add `/local/room-glance-card.js` as a **JavaScript module**.
3. Reload the browser.

## Set up

Add the card from the card picker (**Room Glance**) and use the visual editor:

- **Room:** an area or a floor, an optional own name, and the layout: large, compact or button.
- **Icon:** uses the area's or floor's icon. Turn on **Override** to choose another.
- **From the area:** shows which temperature sensors, lights and presence sensors the card found, so you can check the result. Under **Temperature to show**, keep **Mean of all** or pick **Choose sensors** and tick the ones to use, also from other areas.
- **When you tap the card:** go to a page, show the area (or the areas and floors page for a floor), toggle the lights or no action. Hold and double tap are under **More actions**.

Or in YAML:

```yaml
type: custom:room-glance-card
area: living_room
layout: large          # large, compact or button
tap_action:
  action: navigate
  navigation_path: "#living-room"
hold_action:
  action: toggle-lights
```

| Option | Default | Description |
|---|---|---|
| `area` | – | The area ID. Use either `area` or `floor`. |
| `floor` | – | The floor ID. The card then covers every area on that floor. |
| `layout` | `large` | `large` (6 columns, 1.5 rows), `compact` (6 columns, one row) or `button` (3 columns, two rows). |
| `name` | area or floor name | Own name for the card. |
| `temperature` | all sensors | One sensor or a list of sensors to show. With more than one, the card shows their mean. Leave it out to use every temperature sensor in the area or on the floor. |
| `icon` | area or floor icon | Own icon, for example `mdi:sofa`. A floor without an icon gets one for its level. |
| `tap_action` | `none` | What a tap does. Any Home Assistant action, or `toggle-lights`. |
| `hold_action` | `none` | Same as `tap_action`, for a long press. |
| `double_tap_action` | `none` | Same as `tap_action`, for a double tap. |

`toggle-lights` turns off the lights that are on in the room. When all are off, it turns on all of the room's visible lights.

### What the card counts

- **Temperature:** sensors with device class `temperature` in the area, except diagnostic and configuration sensors, or only the sensors in `temperature`.
- **Lights:** lights in the area that are not hidden, not diagnostic and not light groups.
- **Presence:** binary sensors with device class `motion`, `occupancy` or `presence` in the area.

An entity belongs to an area when it is assigned to it, or when its device is. A floor counts everything in the areas on that floor.

### Coming from nordic-room-card

Change `type` to `custom:room-glance-card`. The card keeps `area`, `floor` (with `scope: floor`) and `icon`, and turns `navigation_path` into a tap action.

## Requirements

Home Assistant 2024.11 or newer.

---

## Norsk

Et rolig kort for ett rom eller én etasje i Home Assistant. Velg et område eller en etasje, så viser kortet gjennomsnittstemperaturen, hvor mange lys som er på og en svak glød når noen er der. Kortet finnes i tre størrelser: stor, kompakt og knapp.

![Room Glance på norsk](images/screenshot-light-nb.png)

- **Alt hentes fra området eller etasjen.** Velg et område, eller en etasje for å ta med alle områdene på den. Kortet finner sensorer og lys, også via enhetens område.
- **Gjennomsnittstemperatur** av alle temperatursensorene i området. Diagnosesensorer, som brikketemperaturen i en smartplugg, telles ikke med. Du kan også velge sensorene selv, også fra andre områder.
- **Lys på.** Skjulte lys og lysgrupper telles ikke, så ingen lys telles to ganger.
- **Ikonet lyser.** Områdets ikon får temaets farge for lys på når minst ett lys er på. Du kan velge et annet ikon.
- **Svak glød ved tilstedeværelse.** Når en bevegelses- eller tilstedeværelsessensor i området melder at noen er der, toner en glød i temaets hovedfarge inn fra øverste venstre hjørne.
- **Tre visninger.** Stor er 1,5 rad med ikonet til høyre. Kompakt er én rad. Knapp er smal og to rader høy, med ikonet øverst.
- **Handlinger ved trykk:** gå til en side eller seksjon, vis området, slå lysene i rommet av og på, eller ingenting. Langt trykk og dobbelttrykk kan bruke alle handlinger i Home Assistant.

**Installer:** I HACS, åpne **⋮ → Egendefinerte repositorier**, legg til `https://github.com/sonkarlsen/Room-Glance` med typen **Dashboard**, og installer **Room Glance**. Last inn nettleseren på nytt.

**Sett opp:** Legg til kortet fra kortvelgeren (**Room Glance**). Velg område eller etasje og visning, eventuelt eget ikon, og hva som skjer når du trykker. Under **Hentet fra området** ser du hvilke sensorer og lys kortet fant.

**Fra nordic-room-card:** Endre `type` til `custom:room-glance-card`. Kortet beholder `area`, `floor` (med `scope: floor`) og `icon`, og gjør `navigation_path` om til en trykkhandling.

## License

MIT

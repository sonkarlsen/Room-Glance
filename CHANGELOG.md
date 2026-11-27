# Changelog

## 1.2.1

- One size for all layouts: the name is 15 px, the temperature 14 px and the icon 32 px in large, compact and button.
- In the large layout the text now starts at the top left; the icon stays centred on the right.
- In the button layout the icon is centred above the text, with a little more space between temperature and lights.

## 1.2.0

- Choose which temperature the card shows, for an area and for a floor: the mean of all sensors (as before), or only the sensors you tick in the editor. You can also add a sensor from another area. With more than one, the card shows their mean.
- The older nordic-room-card's `temperature_entity` is read as the chosen sensor.

## 1.1.0

- Choose a floor instead of an area: the card then covers every area on that floor. The older nordic-room-card's `scope: floor` is read too.
- New layout `button`: narrow (3 columns) and two rows tall, with the icon on top.
- "Show the area" follows the card when you change area or floor, and opens the areas and floors page for a floor.

## 1.0.0

- First version: one room from a Home Assistant area, in a large (1.5 rows) or compact (one row) layout.
- Mean temperature of the area's temperature sensors, without diagnostic sensors.
- Number of lights on, without hidden lights and light groups. The icon gets the theme's colour for lights on.
- Soft glow in the theme's primary colour when someone is in the room.
- Tap, hold and double tap actions, including toggling the room's lights.
- Visual editor that shows which sensors and lights the card found.
- Reads the area, icon and navigation path of the older nordic-room-card.
- English and Norwegian, following the Home Assistant profile.

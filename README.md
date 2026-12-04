# MapGen: 3D map generator for Blender

**MapGen is a Blender add-on that builds detailed, stylized 3D maps and city models of any real place in a few clicks**, from
free OpenStreetMap and Overture Maps data, with every layer easy to adjust.

![A stylized 3D map of central Paris made with MapGen](assets/hero/paris-axon-green-1760.webp)

**[Get MapGen on Superhive](https://superhivemarket.com/products/mapgen?ref=8154)**

**[Watch the overview video](https://youtu.be/6oJec9GmLZE)**

## How you make a map

Open the MapGen tab in the Blender sidebar, click Open Map Picker, search for a place, draw a box around the part you
want (up to 100 km²) and click Generate Map. MapGen builds it in your scene at true scale, one Blender unit per meter.

The map data is free: it comes from Overture Maps, with OpenStreetMap as a backup. There's no account and no API key.

## What's in a map

- **Buildings** with real heights where the map data has them, building parts that keep tall towers in their real
  shape, and roof shapes
- **Roads** from highways down to footways, steps and rail, with crosswalk stripes, and bridges and overpasses that
  can rise onto their own levels
- **Land use, land cover, water, infrastructure and boundaries**, each on its own layer
- **Trees** as painted cards that turn to face the camera, simple 3D trees, or your own tree models
- **Names** as 3D text: street, water and place names, and house numbers
- **Outlines** as 3D lines or Grease Pencil, for a drawn map look

<img src="assets/detail/parts_on.webp" alt="A tower built from its real building parts" width="400">

## Change the look in a few clicks

Ready-made look presets style the whole map: colors, lines and trees. A look can also set the lighting, world and
render settings. Every layer and every building type can be shown, hidden or recolored, most changes show up right
away, and you can save your tweaks as your own looks.

<img src="assets/looks/axon_ink.webp" alt="Lower Manhattan in a MapGen ink-line look" width="600">

## Good to know

MapGen makes stylized maps: clean, readable 3D city maps for renders, diagrams and presentations. It isn't a photoreal
city builder. The ground is flat and there's no satellite imagery, and how much detail you get depends on the map data
for that place.

**Requirements:** Blender 5.2 or newer. Windows (not Windows on ARM), Mac (M1 or newer, macOS 12 or later) and Linux.

## FAQ

**How do I make a stylized 3D map in Blender?**
Search for a place or pan the street map, draw a box over the area you want, and MapGen builds its buildings, roads,
water, parks, trees and street names. Every layer stays separate, so you can show, hide and recolor it, or start from
a ready-made look.

**Does it use Google Maps 3D tiles?**
No. MapGen builds the map from free map data (Overture Maps and OpenStreetMap), so you get clean, separate layers you
can show, hide and recolor, not a photo-scanned mesh.

**Do I need an API key or an account?**
No. You only need an internet connection and Allow Online Access turned on in Blender.

---

## More Blender add-ons by Andrew Luzhetskyi

- [OpenSet Connect](https://superhivemarket.com/products/openset-connect?ref=8154): 100,000+ free 3D models in a Blender model library
- [ABO Connect](https://superhivemarket.com/products/abo-connect-access-8000-free-high-quality-3d-models?ref=8154): free textured furniture and home decor 3D models for Blender
- [Merger](https://superhivemarket.com/products/merger---your-tool-for-simplifying-complex-blender-scenes?ref=8154): merge many objects and clean up CAD imports in Blender

This repository holds MapGen's product page only. The add-on is sold on [Superhive](https://superhivemarket.com/products/mapgen?ref=8154) (formerly Blender Market).

The interactive product page is at https://andrewluzhets.github.io/mapgen/.

Map data in the images: OpenStreetMap contributors (ODbL 1.0); Overture Maps Foundation (CDLA Permissive 2.0).

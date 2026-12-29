# Taquería Dos Hermanos

Website draft for the restaurant at 2153 SC-544 Unit G, Conway, SC, in English and Spanish.
Scrolling builds a taco: tortillas, meat, onion and cilantro, salsa, and then it gets eaten.

## Changing things

| To change | Edit |
|---|---|
| Phone, address, hours, holidays, Google rating | `js/taqueria.js` |
| Dishes, descriptions and prices | `js/taqueria.js` (prices stay hidden until you fill them in) |
| Dish pictures (3D illustrations for now) | replace the file in `images/`, or change `foto` in `js/taqueria.js` |
| Any other wording, in either language | `js/textos.js` |

The site opens in Spanish for visitors whose browser is in Spanish, and in English for everyone else.
The button in the menu bar switches it, and the choice is remembered. Add `?lang=es` to a link to open it in Spanish.

To see it on your own computer it needs a small web server (`python3 -m http.server`), not a double-click.
The 3D library in `js/vendor/three.js` is three.js (MIT licence).

## Before launch

- [ ] The restaurant confirms the dishes, the four meats and the salsas, and gives current prices.
- [ ] The restaurant confirms the hours, including holidays.
- [ ] Ask whether "Two brothers" is true to their story.
- [ ] A Spanish speaker at the restaurant reads both versions.
- [ ] Swap the four illustrated dishes for photos of the restaurant's own food.
- [ ] Add their logo and photos, if they want them.
- [ ] Check that the Google map loads.
- [ ] Remove the `noindex` line in `index.html` so Google can list the site.

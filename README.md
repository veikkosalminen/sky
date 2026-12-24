# Nightsky Views

Little tool to help you decide what to look for from nightsky with your telescope.

https://sky-e1578.web.app

## Development 🚀

Plain JavaScript modules in `public/`. No build and no npm. Start any static server and open the page:

    python3 -m http.server -d public 8000

- `js/main.js` – app state and rendering
- `js/objects.js` – picks, filters and scores the objects
- `js/astronomy.js`, `js/radec-to-altaz.js` – positions in the sky
- `js/location.js` – address search and saved location
- `js/config.js` – telescope address
- `js/data/` – list of sky objects
- `js/ui/` – what you see on the page

A pull request gets a preview address. Merging to `main` publishes the site.

## Dependencies ⚠️

- Calculations of the sun, the moon and planets: https://github.com/0xStarcat/Moshier-Ephemeris-JS (in `public/vendor`)
- Styles: Bulma and Bulmaswatch from a CDN
- Address search: OpenStreetMap Nominatim ([usage policy](https://operations.osmfoundation.org/policies/nominatim/))

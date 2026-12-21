# DiCRA STAC Browser

Web page for browsing the DiCRA data catalogue. Live at [dicra.nabard.org/stac](https://dicra.nabard.org/stac/).

## Run it

You need Node.js 22 or later.

```bash
git clone https://github.com/dicra-commons/STAC-Browser.git
cd STAC-Browser
npm install
npm start
```

Open <http://localhost:8080>. It shows the live DiCRA catalogue.

## Build it

```bash
npm run build
```

The finished site is in `dist`. The catalogue address and other settings are in `config.js`.

## Architecture

```mermaid
flowchart LR
    user[Browser] --> app[DiCRA STAC Browser]
    app -->|collections, items, search| stac[DiCRA STAC API]
    app -->|raster preview| cog[Cloud Optimized GeoTIFF files]
```

## Technology stack

| Area | Used |
| --- | --- |
| Framework | Vue 3, Vue Router, Vuex |
| Build | Vite |
| Styling | Bootstrap 5 |
| Maps | OpenLayers |
| Serving | nginx in Docker |

## Licence

ISC, see [LICENSE](LICENSE).

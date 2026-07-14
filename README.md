# DriveFocus

A focus timer that takes you for a drive. Pick a real road, set a session length,
and let an ambient drive play out on a live map while you work — instead of watching
a countdown. Finish sessions to earn credits, collect cars in the garage, and keep a
weekly streak.

## Features

- Ambient driving along real routes (16 routes across the UK, Germany, USA and Japan)
- Focus sessions from 15–90 minutes, or a custom length
- Live weather for the route's real-world location
- Ambient sound options (tyre hum, rain, ocean)
- A garage of cars unlocked with earned credits, each tracking its own mileage
- Weekly stats: focus time, routes, distance and streak
- Cross-device sync for signed-in users

## Tech

- Vanilla HTML/CSS/JavaScript (no build step)
- [Mapbox GL JS](https://www.mapbox.com/) for the map and routing
- [Firebase](https://firebase.google.com/) Authentication + Firestore
- [Stripe](https://stripe.com/) for optional credit purchases / tips
- Firebase Cloud Functions (`index.js`) for secure server-side actions

## Running locally

1. Copy the config template and fill in your own keys:
   ```sh
   cp config.example.js config.js
   ```
   All keys are client-side/public. Restrict your Mapbox token to your domain.
2. Serve the folder with any static server, e.g.:
   ```sh
   npx http-server -p 5187 -c-1 .
   ```
3. Open `http://localhost:5187`.

## Project layout

- `index.html`, `styles.css`, `mobile-fix.css`, `tablet-fix.css` — the app UI
- `app.js` — app logic (map, drive loop, garage, stats)
- `auth.js` — Firebase auth + user data
- `config.js` — your API keys (gitignored; see `config.example.js`)
- `index.js` — Firebase Cloud Functions
- `firestore.rules`, `firestore.indexes.json`, `firebase.json` — Firebase config

## License

All rights reserved unless stated otherwise.

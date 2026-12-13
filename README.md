# NOIR | Front End Engineering II · PBE III

## Run the included production build

Use Node.js 22.12 or newer. Extract the ZIP, open a terminal in the NOIR directory and run `node server.cjs`. Open http://localhost:3000 in a browser. Stop with Ctrl+C. The included dist and runtime folders, data and server are sufficient for this demo. Opening index.html directly bypasses the REST server.

## Develop, test and rebuild

Run these in the NOIR directory.

```sh
npm ci
npm test
npm run build
npm start
```

For hot reload, leave the Node server on port 3000 and run `npm run dev` in a second terminal. Visit http://localhost:5173. Vite forwards /api requests to Node. Rebuild after editing before using the production server again.

The collection, fonts, imagery and garage work without external services. The Journal automatically loads Motor1 or Carscoops RSS over the internet. No API key is needed. A valid GNEWS_API_KEY in .env optionally gives GNews priority after restart. Never commit .env. The server caches results for ten minutes. On a temporary outage it labels the last successful result as saved for up to 24 hours while the server stays running. With no cached results it shows a retry button. Open http://localhost:3000/api/news to inspect the provider and articles. The build script bundles the RSS parser in runtime/ so the extracted application can run without npm install.

## GitHub and deployment

Use your existing team repository and preserve its history. Work in a branch, review the diff, run the tests and merge through your normal process. Keep the app at the repository root for the supplied GitHub Actions workflow and Render configuration. Exclude node_modules, dist, private keys and the optional history bundle. GitHub Actions runs npm ci, npm test and npm run build on pushes and pull requests.

For a Node host, build with `npm ci --include=dev && npm run build`, start with `npm start` and check /api/cars. A Render Blueprint configuration is included. Verify a direct refresh at /vehicle/aston and test both mobile navigation and the Journal on the deployed URL. A static-only host cannot run server.cjs.

The optional NOIR-history.bundle in the archive contains the local AI-assisted development commits. Inspect with `git clone NOIR-history.bundle reviewed-noir` from the extracted directory. The clone needs npm ci and npm run build. These commits do not establish semester-long participation. No GitHub push or public deployment has been performed.

## Scope

The active app builds on the React prototype and photographs from the supplied ZIP. It uses a curated set of ten sample entries. Verify all photo identities, specifications, prices and usage rights before public use. USD amounts, race results and option prices illustrate UI behaviour. The gallery exposes the original 217-frame interaction through a slider. Configuration changes the estimate and saved specification, while the studio photos stay fixed. Print uses the browser's PDF option.

The original static login stored passwords in plain text. This edition uses a display name on one device, without authentication. The garage is shared by users of that browser profile. Booking checks the form locally and saves only model, day and slot. There is no dealer integration. The Concierge uses matching rules. The legacy static pages are preserved in your original upload.

## Presentation

Open Presentation.html locally from the extracted folder. Use the arrow keys or the buttons. Review VIVA.md before rehearsing and add your own contributions and deployment evidence.

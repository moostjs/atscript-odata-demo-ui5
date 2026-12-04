# Roastery: an OData v4 service in SAP Fiori® elements on OpenUI5

Roastery is a coffee roaster's wholesale desk: coffees, orders with their items, and cafés. This app shows the
Roastery OData v4 service in the stock SAP Fiori® elements V4 templates, List Report and Object Page, on
[OpenUI5](https://openui5.org). The templates are unchanged and the app has no page code. The pages come from the
service's `$metadata`, with its labels, texts, value lists, capabilities, version tokens and when each action is
available, plus the app's annotation file, which says what goes where. The app is in English, like the service,
whatever the browser's language, its dates and numbers included.

## Run it

You need Node 22.12 or newer and pnpm 10 (`corepack enable` picks the version the repo pins).

```sh
pnpm install
pnpm dev
```

Open <http://localhost:8080>. The dev server sends the app's calls to the public Roastery service. Everyone shares its
data, and it resets every 30 minutes.

`pnpm install` also installs Fiori elements for OpenUI5 (`@sap/open.fe`), which SAP licenses on its own terms: see
[Licences](#licences).

## What you can do

- Browse Coffees, Orders and Cafés: each list has filters and a search, and opens a page for each row.
- On a page, see the header figures (price and stock, an order's status and total) and the sections, with the value
  helps the service describes.
- Run the actions, each enabled when the service says it is available: retire a coffee, confirm, ship or cancel an
  order, and receive beans from the Coffees list.
- Edit a field in place: double-click it (or use its pencil), change it and save. That sends a PATCH with the row's
  version token. When the service refuses, its message lands on the field it is about: a price below cost on Price, a
  region outside the coffee's origin on Region. Origin and Region are edited together.
- Edit an order's item on its own page, and delete coffees and cafés (the service refuses one that is in use).

A full Edit mode and Create are in Fiori elements V4 for services with drafts or sticky sessions. The Roastery service
has neither, so this app has no Edit button and no Create, and an order's items are edited but not added.

## What's where

| Path | What |
| --- | --- |
| `webapp/manifest.json` | the app: three List Reports and their Object Pages (Fiori elements' templates), their routes, and the service |
| `webapp/annotations/annotation.xml` | the layout: columns, filters, titles, header figures, sections, action buttons and the order status's colours. It also repeats four of the service's value lists with their constant moved last, since Fiori elements shows a dropdown's first column |
| `webapp/Component.js` | the Fiori elements app component; everything else is in the manifest |
| `webapp/shell/` | a header with the three lists and About. Fiori elements on OpenUI5 has no launchpad, so this small view holds the app, and its tabs go to the app's lists |
| `webapp/index.html`, `webapp/i18n/`, `webapp/favicon.svg` | the page, its texts and the roaster's bean |
| `ui5.yaml` | the OpenUI5 libraries the app uses, and the dev server's two additions below |
| `odata-proxy.js` | the dev server's proxy from `/odata/v4/roastery` to `ODATA_URL` |
| `open-fe-dev.js` | opens the page in development with the settings that load Fiori elements' bundles |
| `open-fe-build.mjs` | the build's second step: Fiori elements' libraries, which come built, copied into `dist` |

Read the code in this order:

1. `webapp/manifest.json`
2. `webapp/annotations/annotation.xml`
3. `webapp/shell/`

## Your own service

Set `ODATA_URL` to its URL:

```sh
ODATA_URL=https://your-service.example/odata/v4/roastery pnpm dev
```

The pages are for the Roastery's entity types, so it has to be a Roastery service, such as one you run from the
service's repository.

## The browser's console

Fiori elements asks for a few pieces that come only with SAPUI5: the `sap.insights` and `sap.suite.ui.microchart`
libraries, the theme and texts of `sap.fe.controls`, and a usage beacon to `/sap/bc/ui2/flp`. On OpenUI5 those requests
answer 404, and the app works without them. Without those texts, the tooltips of the in-place edit buttons show their
text keys. In development, OpenUI5 also asks for `Component-preload.js`, which only the build has.

## Scripts

| Script | What it does |
| --- | --- |
| `pnpm dev` | the app on `ui5 serve`, with the proxy to the service |
| `pnpm build` | a static build into `dist/`: the app and OpenUI5 built by `ui5 build`, then Fiori elements' libraries copied in |
| `pnpm lint` | the UI5 linter |

## Licences

The app's code is [MIT](LICENSE). OpenUI5 is [Apache 2.0](https://github.com/UI5/openui5/blob/master/LICENSE.txt).
Fiori elements for OpenUI5, the npm package `@sap/open.fe`, is licensed by SAP under the
[SAP Freeware License Agreement](https://tools.hana.ondemand.com/sap-freeware-license.txt): installing the dependencies
means you accept it, and it is for your own internal use. This repository contains none of its files. The dev tool
`@ui5/linter` installs `@sapui5/types`, which SAP licenses under the
[SAP Developer License Agreement](https://tools.hana.ondemand.com/developer-license-3_2.txt).

SAP, SAP Fiori, SAPUI5 and other SAP products and services mentioned herein, as well as their respective logos, are
trademarks or registered trademarks of SAP SE (or an SAP affiliate company) in Germany and other countries. This demo
is an independent open-source project and is not affiliated with, sponsored or endorsed by SAP SE.

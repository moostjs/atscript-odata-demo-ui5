# Roastery: an OData v4 service in SAP Fiori® elements on OpenUI5

Roastery is a coffee roaster's wholesale desk: coffees, orders with their items, and cafés. This app shows the
Roastery OData v4 service in the stock SAP Fiori® elements V4 templates, List Report and Object Page, on
[OpenUI5](https://openui5.org). The templates are unchanged. The pages come from the service's `$metadata`, with its
labels, texts, value lists, capabilities, version tokens and when each action is available, plus the app's annotation
file, which says what goes where. The app's own code is a header with its pages, the Overview, and the dialogs of
Create and Add item. The app is in English, like the service,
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
  order, and receive beans or reprice all coffees from the Coffees list.
- Edit a field in place: double-click it (or use its pencil), change it and save. That sends a PATCH with the row's
  version token. Origin and Region are edited together. When the service refuses the change, such as a price below
  cost, the page doesn't say so: see below.
- Create a coffee, a café or an order from its list, and add items to a new order from its page. A dialog asks for
  the fields; the service's refusals land on the field they are about, and the new row's page opens.
- Edit an order's item on its own page, and delete coffees and cafés (the service refuses one that is in use).

Create and Add item are the app's own custom actions, on Fiori elements' extension point for them: stock Fiori elements
V4 offers Create only on services with drafts or sticky sessions, which the Roastery service doesn't have. For the same
reason there is no Edit button: fields are edited in place.

Fiori elements' inline edit holds a change until you save it only on a service with drafts, for a draft's saved row.
On this service, which has none, the change goes out as soon as you press Enter or leave the field. Saving then finds
nothing left to send, so Fiori elements ends the edit and clears the page's messages, the service's refusal among
them. The refused value stays on the page, unsaved, and goes out again with the row's next change, which the service
refuses too, until you reload the page.

The Overview, where the app starts, shows the order pipeline, the revenue of the last six months, the bestsellers of
the last 12 weeks and the beans in stock by origin. It is a custom page, on Fiori elements' extension point for one,
made of standard OpenUI5 controls: Fiori elements' Overview Page template and SAP's chart libraries come only with
SAPUI5, so its bars are a small SVG chart of its own.

## What's where

| Path | What |
| --- | --- |
| `webapp/manifest.json` | the app: the Overview, three List Reports and their Object Pages (Fiori elements' templates), their routes, and the service |
| `webapp/annotations/annotation.xml` | the layout: columns, filters, titles, header figures, sections, action buttons, the order status's colours, and that the list reads the coffees again after Reprice all. It also repeats four of the service's value lists with their constant moved last, since Fiori elements shows a dropdown's first column |
| `webapp/Component.js` | the Fiori elements app component; everything else is in the manifest |
| `webapp/shell/` | a header with the Overview, the three lists and About. Fiori elements on OpenUI5 has no launchpad, so this small view holds the app, and its tabs go to the app's pages |
| `webapp/ext/overview/` | the Overview: its view, its controller, which reads the page's data in one `$batch`, its bar chart (`BarChart.js`) and its styles |
| `webapp/ext/` | Create and Add item: the actions (`Create.js`, wired in the manifest's `controlConfiguration`), a dialog over a new row that the service creates on Create (`CreateDialog.js`), and one dialog for each (`*.fragment.xml`) |
| `webapp/index.html`, `webapp/i18n/`, `webapp/favicon.svg` | the page, its texts and the roaster's bean |
| `ui5.yaml` | the OpenUI5 libraries the app uses, and the dev server's two additions below |
| `odata-proxy.js` | the dev server's proxy from `/odata/v4/roastery` to `ODATA_URL` |
| `open-fe-dev.js` | opens the page in development with the settings that load Fiori elements' bundles |
| `open-fe-build.mjs` | the build's second step: Fiori elements' libraries, which come built, copied into `dist` |

Read the code in this order:

1. `webapp/manifest.json`
2. `webapp/annotations/annotation.xml`
3. `webapp/ext/`
4. `webapp/shell/`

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

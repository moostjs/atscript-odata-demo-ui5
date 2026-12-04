// The Fiori elements app: its pages, routes and data are all in manifest.json.
sap.ui.define(["sap/fe/core/AppComponent"], (AppComponent) => {
  "use strict";

  return AppComponent.extend("roastery.Component", {
    metadata: {
      manifest: "json",
    },
  });
});

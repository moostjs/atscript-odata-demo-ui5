// Puts the shell on the page.
sap.ui.define(["sap/ui/core/mvc/XMLView"], (XMLView) => {
  "use strict";

  XMLView.create({ viewName: "roastery.shell.Shell" }).then((view) => view.placeAt("content"));
});

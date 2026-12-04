// The header's tabs go to the Overview and the app's lists (its routes in manifest.json) and follow where the app is.
sap.ui.define(
  ["sap/m/MessageBox", "sap/ui/core/mvc/Controller", "sap/ui/core/routing/HashChanger", "sap/ui/model/resource/ResourceModel"],
  (MessageBox, Controller, HashChanger, ResourceModel) => {
    "use strict";

    /** The tab of a hash: Orders(1079) and /Orders(1079) are in Orders, the empty hash is the Overview. */
    const tabOf = (hash) => /^\/?(Coffees|Orders|Cafes)/.exec(hash)?.[1] ?? "Overview";

    return Controller.extend("roastery.shell.Shell", {
      onInit() {
        this.getView().setModel(new ResourceModel({ bundleName: "roastery.i18n.i18n", supportedLocales: [""], fallbackLocale: "", async: true }), "i18n");
        const hashes = HashChanger.getInstance();
        const follow = () => this.byId("tabs").setSelectedKey(tabOf(hashes.getHash()));
        hashes.attachEvent("hashChanged", follow);
        follow();
      },

      onSelect(event) {
        const tab = event.getParameter("key");
        HashChanger.getInstance().setHash(tab === "Overview" ? "" : tab);
      },

      async onAbout() {
        const i18n = await this.getView().getModel("i18n").getResourceBundle();
        MessageBox.information(i18n.getText("aboutText"), { title: i18n.getText("about") });
      },
    });
  },
);

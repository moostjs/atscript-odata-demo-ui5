// The app's Create and Add item: custom actions (Fiori elements' extension point, wired in manifest.json under
// controlConfiguration → actions), each a dialog over a new row (CreateDialog.js). Stock Fiori elements V4 creates
// rows only in services with drafts or sticky sessions, which the Roastery service doesn't have.
sap.ui.define(["roastery/ext/CreateDialog", "sap/ui/core/Fragment", "sap/ui/model/Filter"], (open, Fragment, Filter) => {
  "use strict";

  /** A new row of `path` in the dialog `fragment`. Once the service has it, the list shows it and its page opens. */
  async function create(api, path, fragment, data, controller) {
    const context = await open(api, { path, fragment: `roastery.ext.${fragment}`, data, controller });
    if (context) {
      await api.refresh();
      api.routing.navigate(context);
    }
  }

  // `this` is the page's ExtensionAPI
  return {
    coffee() {
      return create(this, "/Coffees", "CoffeeDialog", { roastLevel: 3, stockKg: 0 }, {
        // the regions of the chosen origin, and none chosen yet
        onOriginChange(event) {
          event.getSource().getBindingContext().setProperty("region_code", null);
          const regions = Fragment.byId("CoffeeDialog", "region").getBinding("items");
          regions.filter(new Filter("country_code", "EQ", event.getSource().getSelectedKey()));
        },
      });
    },
    cafe() {
      return create(this, "/Cafes", "CafeDialog", {});
    },
    order() {
      return create(this, "/Orders", "OrderDialog", {});
    },
    // The order's items are added to the set (the service takes POST on OrderItems, not on an order's items),
    // then the page reads the items and the order again: its total, and its version token for the next edit.
    async item(order) {
      const added = await open(this, { path: "/OrderItems", fragment: "roastery.ext.ItemDialog", data: { order_ID: order.getProperty("ID") } });
      if (added) await this.refresh();
    },
  };
});

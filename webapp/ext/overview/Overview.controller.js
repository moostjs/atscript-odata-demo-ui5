// The Overview's data (Overview.view.xml), the same as the Atscript apps' Overview: three grouped reads with $apply,
// which the service takes on Orders and Coffees (Aggregation.ApplySupported), and the service's bestsellers function.
// They go through the app's OData model, which sends the four together as one $batch, each time the page shows.
sap.ui.define(
  ["sap/fe/core/PageController", "sap/ui/core/format/DateFormat", "sap/ui/core/format/NumberFormat", "sap/ui/model/json/JSONModel"],
  (PageController, DateFormat, NumberFormat, JSONModel) => {
    "use strict";

    const PIPELINE = ["N", "C", "S", "D", "X"]; // the stages in order; Cancelled stands apart (Overview.css)
    /** A status's state and icon as the Orders list shows them: its Criticality in annotation.xml. */
    const STATES = {
      N: { state: "None", icon: "" },
      C: { state: "Information", icon: "sap-icon://information" },
      S: { state: "Success", icon: "sap-icon://status-positive" },
      D: { state: "Success", icon: "sap-icon://status-positive" },
      X: { state: "Error", icon: "sap-icon://error" },
    };
    const compact = NumberFormat.getFloatInstance({ style: "short", maxFractionDigits: 1 }); // 16.6K
    const integer = NumberFormat.getIntegerInstance({ groupingEnabled: true });
    const monthName = DateFormat.getDateInstance({ pattern: "MMM", UTC: true });

    /** The last six months as the service dates its orders ("2026-11", in UTC), this one last. */
    const lastSixMonths = () =>
      [-5, -4, -3, -2, -1, 0].map((offset) => {
        const date = new Date();
        date.setUTCMonth(date.getUTCMonth() + offset, 1);
        return date.toISOString().slice(0, 7);
      });

    /** The rows of the entity set `path` with the transformations `apply` ($apply). */
    async function rowsOf(model, path, apply) {
      const binding = model.bindList(path, undefined, undefined, undefined, { $apply: apply });
      const rows = (await binding.requestContexts(0, 100)).map((context) => context.getObject());
      binding.destroy();
      return rows;
    }

    /** The rows the function `path` returns, called with `parameters`. */
    async function resultOf(model, path, parameters) {
      const binding = model.bindContext(path);
      for (const [name, value] of Object.entries(parameters)) binding.setParameter(name, value);
      await binding.invoke();
      const rows = await binding.getBoundContext().requestObject("value");
      binding.destroy();
      return rows;
    }

    return PageController.extend("roastery.ext.overview.Overview", {
      onInit() {
        PageController.prototype.onInit.apply(this);
        this.getView().setModel(new JSONModel({}), "ov");
        this.getAppComponent().getRouter().getRoute("Overview").attachPatternMatched(() => this.show());
      },

      async show() {
        const ov = this.getView().getModel("ov");
        this.getView().setBusy(true);
        try {
          ov.setData(await this.read());
        } catch (error) {
          ov.setData({ error: error.message });
        }
        this.getView().setBusy(false);
      },

      async read() {
        const model = this.getView().getModel();
        const i18n = await this.getView().getModel("i18n").getResourceBundle();
        const sixMonths = lastSixMonths();
        const [stages, months, origins, best] = await Promise.all([
          rowsOf(model, "/Orders", "groupby((status_code,statusName),aggregate($count as orders))"),
          rowsOf(
            model,
            "/Orders",
            `filter(status_code ne 'X' and orderMonth ge '${sixMonths[0]}')` +
              "/groupby((orderMonth,currency_code),aggregate(total with sum as revenue))",
          ),
          rowsOf(model, "/Coffees", "filter(active eq true)/groupby((origin_code,originName),aggregate(stockKg with sum as kg))"),
          resultOf(model, "/bestsellers(...)", { weeks: 12, count: 5 }),
        ]);
        return {
          stages: stages
            .sort((a, b) => PIPELINE.indexOf(a.status_code) - PIPELINE.indexOf(b.status_code))
            .map((stage) => ({ ...stage, ...STATES[stage.status_code] })),
          // all six, also this one on its first day: a month without orders is a 0
          months: sixMonths.map((month, i) => {
            const value = Number(months.find((row) => row.orderMonth === month)?.revenue ?? 0);
            const name = monthName.format(new Date(`${month}-01T00:00:00Z`));
            const current = i === sixMonths.length - 1;
            return { label: current ? i18n.getText("soFar", [name]) : name, value, text: compact.format(value), current };
          }),
          currency: months[0]?.currency_code,
          best: best.map((coffee, i) => ({ ...coffee, rank: i + 1 })),
          origins: origins
            .sort((a, b) => b.kg - a.kg)
            .map((origin) => ({ label: origin.originName, value: Number(origin.kg), text: integer.format(origin.kg) })),
        };
      },

      // Unfiltered: Fiori elements fills a list's filters from a launchpad's start-up parameters, which this app has not
      onStage() {
        this.routing.navigateToRoute("OrdersList");
      },

      onBestseller(event) {
        const coffee = event.getParameter("listItem").getBindingContext("ov").getProperty("ID");
        this.routing.navigateToRoute("CoffeesObjectPage", { key: String(coffee) });
      },
    });
  },
);

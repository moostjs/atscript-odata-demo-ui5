// The Overview's bars. OpenUI5 has no chart library (SAP's are SAPUI5-only), so this small control draws them in SVG.
// `bars` is a list of { label, value, text, current }: `text` is the value as shown, `current` marks one bar apart.
// Columns: one SVG, a column per bar, its text above and its label under it. Rows (`rows`): a row per bar, its label,
// a bar and its text, in two columns where they fit. Every size and place is an SVG attribute, never a style
// attribute: the page's Content-Security-Policy allows no inline styles. Colours, fonts and the rows' layout are in
// Overview.css.
sap.ui.define(["sap/ui/core/Control"], (Control) => {
  "use strict";

  const HEIGHT = 300; // the columns' SVG, in px: the bars between a text line above and a label line under them
  const TOP = 24;
  const BASE = HEIGHT - 28;

  /** A bar's length as a share of the largest value, at least 1, in percent. */
  const share = (bars, value) => (100 * value) / Math.max(1, ...bars.map((bar) => bar.value));

  function text(rm, className, attributes, content) {
    rm.openStart("text").class(className);
    for (const [name, value] of Object.entries(attributes)) rm.attr(name, value);
    rm.openEnd().text(content).close("text");
  }

  function renderColumns(rm, bars) {
    rm.openStart("svg").attr("width", "100%").attr("height", HEIGHT).attr("overflow", "visible").openEnd();
    const slot = 100 / bars.length;
    bars.forEach((bar, i) => {
      const height = Math.max(bar.value > 0 ? 2 : 0, ((BASE - TOP) * share(bars, bar.value)) / 100);
      const middle = `${slot * (i + 0.5)}%`;
      rm.openStart("rect").class(bar.current ? "roasteryBarCurrent" : "roasteryBar");
      rm.attr("x", `${slot * (i + 0.2)}%`).attr("width", `${slot * 0.6}%`).attr("y", BASE - height).attr("height", height);
      rm.attr("rx", 4).openEnd().close("rect");
      const current = bar.current ? " roasteryBarChartCurrent" : "";
      text(rm, `roasteryBarChartValue${current}`, { x: middle, y: BASE - height - 6, "text-anchor": "middle" }, bar.text);
      text(rm, `roasteryBarChartLabel${current}`, { x: middle, y: HEIGHT - 6, "text-anchor": "middle" }, bar.label);
    });
    rm.voidStart("line").class("roasteryBarChartAxis").attr("x1", 0).attr("x2", "100%").attr("y1", BASE).attr("y2", BASE);
    rm.voidEnd();
    rm.close("svg");
  }

  function renderRows(rm, bars) {
    rm.openStart("ul").openEnd();
    for (const bar of bars) {
      rm.openStart("li").openEnd();
      rm.openStart("span").openEnd().text(bar.label).close("span");
      rm.openStart("svg").attr("width", "100%").attr("height", 8).attr("aria-hidden", "true").openEnd();
      rm.openStart("rect").class("roasteryBar").attr("width", `${Math.max(1, share(bars, bar.value))}%`).attr("height", 8);
      rm.attr("rx", 3).openEnd().close("rect");
      rm.close("svg");
      rm.openStart("b").openEnd().text(bar.text).close("b");
      rm.close("li");
    }
    rm.close("ul");
  }

  return Control.extend("roastery.ext.overview.BarChart", {
    metadata: {
      properties: {
        bars: { type: "object[]", defaultValue: [] },
        rows: { type: "boolean", defaultValue: false },
      },
    },
    renderer: {
      apiVersion: 2,
      render(rm, chart) {
        const bars = chart.getBars() ?? [];
        rm.openStart("div", chart).class(chart.getRows() ? "roasteryBarChartRows" : "roasteryBarChart").openEnd();
        if (chart.getRows()) renderRows(rm, bars);
        else renderColumns(rm, bars);
        rm.close("div");
      },
    },
  });
});

// Fiori elements under ui5 serve. @sap/open.fe ships its libraries built, and some of their modules come only in
// their bundles (library-preload.js), while ui5 serve serves the OpenUI5 libraries as sources, which have no
// bundles. So the dev server opens the page with two OpenUI5 settings: load the bundles of these three Fiori
// elements libraries, and no others. The build (pnpm build) has every library's bundle and needs neither.
const SETTINGS = "sap-ui-preload=async&sap-ui-xx-libraryPreloadFiles=none,sap.fe.core:js,sap.fe.macros:js,sap.fe.templates:js";

module.exports = () => (req, res, next) => {
  if ((req.path === "/" || req.path === "/index.html") && !("sap-ui-preload" in req.query)) {
    res.redirect(`/index.html?${SETTINGS}`);
  } else {
    next();
  }
};

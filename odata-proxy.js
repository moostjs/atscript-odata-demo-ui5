// The dev server's proxy: the page calls the service at /odata/v4/roastery (manifest.json), and this sends each call
// to the same place under ODATA_URL, the service's URL, which is the public service unless you set it.
// ui5-middleware-simpleproxy does the proxying; the service's path goes on the request.
const simpleproxy = require("ui5-middleware-simpleproxy/lib/proxy.js");

const service = new URL(process.env.ODATA_URL || "https://demo.odata.atscript.dev/odata/v4/roastery");
const path = service.pathname.replace(/\/+$/, "");

module.exports = async (parameters) => {
  const proxy = await simpleproxy({ ...parameters, options: { configuration: { baseUri: service.origin } } });
  return (req, res, next) => {
    req.url = path + req.url;
    proxy(req, res, next);
  };
};

// Ergänzt app.json: Für die iPhone-App (NATIVE_BUILD=1) liegt die Seite im Hauptverzeichnis, nicht unter /smacznego.
module.exports = ({ config }) => ({
  ...config,
  experiments: { ...config.experiments, baseUrl: process.env.NATIVE_BUILD ? undefined : config.experiments?.baseUrl },
});

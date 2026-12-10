const colors = require("./src/theme/colors");

// Expo reads app.json first and passes its resolved values to this config.
module.exports = ({ config }) => ({
  ...config,
  android: {
    ...config.android,
    adaptiveIcon: {
      ...config.android?.adaptiveIcon,
      backgroundColor: colors.ui.white,
    },
  },
  plugins: config.plugins?.map((plugin) =>
    Array.isArray(plugin) && plugin[0] === "expo-splash-screen"
      ? [plugin[0], { ...plugin[1], backgroundColor: colors.ui.white }]
      : plugin,
  ),
});

# Cabbo — Image Assets

This directory contains the branding assets used by Cabbo, an Expo React Native application for scheduled cab bookings on Android, iOS and web.

## Brand guidelines

Cabbo's visual identity should remain calm, modern, minimal and trustworthy.

- Always use the original Cabbo logo as the source artwork.
- Preserve its spelling, proportions, colours, car silhouette and green/yellow directional marks.
- Do not redraw, stretch, recolour or reinterpret the logo.
- Do not introduce taglines, decorative illustrations, gradients or shadows.
- Adjust only canvas size, uniform scaling, padding and background as required by the platform.
- Use genuine PNG alpha transparency where required, never a baked-in checkerboard.

## Asset inventory

| File | Dimensions | Background | Purpose |
| --- | --- | --- | --- |
| `cabbo-app-icon.png` | 1024 × 1024 | Opaque white (RGB) | Shared app icon, iOS icon and Android fallback |
| `cabbo-android-adaptive-foreground.png` | 1024 × 1024 | Transparent (RGBA) | Android adaptive icon foreground |
| `cabbo-splash-transparent.png` | 1024 × 1024 | Transparent (RGBA) | Native splash screen |
| `cabbo-splash-white.png` | 1024 × 1024 | Opaque white (RGB) | Alternative splash asset / visual reference |
| `cabbo-favicon.png` | 512 × 512 | Transparent (RGBA) | Web browser favicon |

The white splash is optional and is not referenced by the recommended configuration. A separate iOS icon or Android background image is not required for the current design.

## Expo configuration

### Asset mapping

All paths are relative to the project root.

| Configuration key | Asset / value |
| --- | --- |
| `expo.icon` | `./assets/images/cabbo-app-icon.png` |
| `expo.ios.icon` | Not set; inherits `expo.icon` |
| `expo.android.adaptiveIcon.foregroundImage` | `./assets/images/cabbo-android-adaptive-foreground.png` |
| `expo.android.adaptiveIcon.backgroundColor` | `colors.ui.white` via `app.config.js` |
| `expo.web.favicon` | `./assets/images/cabbo-favicon.png` |
| `expo-splash-screen` plugin: `image` | `./assets/images/cabbo-splash-transparent.png` |
| `expo-splash-screen` plugin: `imageWidth` | `200` |
| `expo-splash-screen` plugin: `backgroundColor` | `colors.ui.white` via `app.config.js` |

### app.json

Relevant configuration excerpt only. Merge these settings into the existing configuration; preserve unrelated settings and plugins.

```json
{
  "expo": {
    "icon": "./assets/images/cabbo-app-icon.png",
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/images/cabbo-android-adaptive-foreground.png"
      }
    },
    "web": {
      "favicon": "./assets/images/cabbo-favicon.png"
    },
    "plugins": [
      "expo-router",
      [
        "expo-splash-screen",
        {
          "image": "./assets/images/cabbo-splash-transparent.png",
          "imageWidth": 200
        }
      ]
    ]
  }
}
```

### app.config.js

The existing dynamic configuration preserves the static configuration and injects theme-controlled background colours. No changes are required for the asset migration.

```js
const colors = require("./src/theme/colors");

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
```

### Configuration precedence

- Expo reads `app.json` before evaluating `app.config.js`.
- The dynamic configuration overrides the adaptive icon and splash background colours from `app.json`.
- `ios.icon` and `android.icon`, if introduced, override the shared icon for their respective platforms. Android adaptive icon settings take precedence for adaptive launcher icons.
- A future splash plugin `dark` configuration can provide a separate dark-mode appearance.
- Keep the theme as the single source of truth for the two native background colours. Verify that `colors.ui.white` resolves to `#FFFFFF`.

## Platform-specific design

### Android adaptive icon

Android applies launcher-dependent masks to separate foreground and background layers. The nominal layer size is 108 × 108 dp, with a central 66 dp diameter safe region for essential artwork. On a 1024 px canvas this corresponds to approximately 626 px in diameter.

The dedicated foreground uses conservative padding to protect the entire original logo, including its lettering and directional marks. Do not replace it with the primary app icon or remove its padding merely to make it look larger. The solid white background is supplied by configuration, not a separate image.

A monochrome asset for themed Android icons is optional and is not included in the current scope.

### iOS and shared app icon

Use the opaque 1024 × 1024 RGB PNG. Do not add transparency or pre-mask the outer canvas. iOS applies its own icon shape. The original rounded blue logo sits on a white canvas; the surrounding white space is intentional.

### Native splash screen

Use the transparent splash PNG with the theme-controlled white background. The configured `imageWidth: 200` controls the nominal image width, not necessarily the visible logo width, because the PNG includes padding. Actual rendering may vary by platform and OS version, especially on Android 12 and later.

Keep the startup experience minimal: no tagline, extra illustration, artificial delay or loading indicator. Do not use the splash asset as an adaptive foreground or launcher icon.

### Web favicon

Use the dedicated transparent favicon with minimal padding. At 16 × 16 px the full wordmark may not be legible; the overall blue icon and white car should remain recognisable. Do not invent a simplified logo without a separate brand decision.

## Build and validation

Inspect the resolved configuration from the project root:

```sh
npx expo config --type public
```

Confirm paths, plugin settings and resolved background colours. Native icon and splash changes require a new native build; Metro reload alone is insufficient. Expo Go is not authoritative for final splash rendering.

For local Android development:

```sh
npx expo run:android
```

For release-like EAS builds (assuming a `preview` profile exists in `eas.json`):

```sh
eas build --platform android --profile preview
eas build --platform ios --profile preview
```

If the project maintains generated native directories, ensure the relevant config-plugin changes are applied through the project's native generation workflow before rebuilding. Do not blindly run a destructive clean prebuild over manually maintained native changes.

### Android emulator

- [ ] Check circular and rounded-square launcher masks.
- [ ] Verify that the car, lettering and directional marks are not clipped.
- [ ] Verify cold-start splash size, centring and background.
- [ ] Test light and dark system appearance.

### Physical Android device

- [ ] Check home-screen and app-drawer icons under the device's launcher mask.
- [ ] Check cold launch after force-stopping the app.
- [ ] Verify there are no unexpected flashes or background seams.
- [ ] Verify a smooth splash-to-app transition.
- [ ] Reinstall if necessary to rule out cached launcher icons.

### iOS build / TestFlight

- [ ] Verify the home-screen icon and system-applied mask.
- [ ] Check icon visibility in Spotlight and Settings.
- [ ] Verify splash placement on different screen sizes.
- [ ] Check light, dark and tinted icon appearances where supported.
- [ ] Complete App Store Connect build validation before release.

### Web

- [ ] Verify the favicon in browser tabs at 16 × 16 and 32 × 32 px.
- [ ] Check light and dark browser themes.
- [ ] Clear cached favicons if necessary.

## Maintenance and acceptance criteria

When replacing or regenerating an asset:

1. Start with the original approved logo, not a previously resized derivative or an AI-generated approximation.
2. Preserve the filenames unless intentionally changing the Expo configuration.
3. Verify PNG format, square dimensions, colour mode and actual alpha-channel behaviour.
4. Confirm opaque assets have no alpha channel and transparent assets contain transparent pixels.
5. Check centring, safe-area clearance and small-size legibility.
6. Rebuild and repeat the relevant platform checks.
7. Commit related image and configuration changes together and update this README if the asset contract changes.

The original source artwork should be retained separately for future exports. The initial asset preparation used direct compositing of the supplied logo, with very low-opacity edge artifacts removed before resizing. No brand elements were intentionally reconstructed.

### Validation status and assumptions

The initial asset preparation reported image-level checks for PNG format, dimensions, transparency and adaptive safe-area clearance. Native builds, physical-device rendering and store acceptance remain unverified. This README does not certify platform compliance or replace release testing. The expected white theme value and EAS preview profile must be confirmed in the project.

## References

- [Expo app icons](https://docs.expo.dev/develop/user-interface/app-icons/)
- [Expo splash screens](https://docs.expo.dev/develop/user-interface/splash-screen-and-app-icon/)
- [Expo app configuration](https://docs.expo.dev/workflow/configuration/)
- [Expo app config reference](https://docs.expo.dev/versions/latest/config/app/)
- [Android adaptive icons](https://developer.android.com/develop/ui/views/launch/icon_design_adaptive)
- [Apple Human Interface Guidelines — App icons](https://developer.apple.com/design/human-interface-guidelines/app-icons)

---

Cabbo Mobility Pvt Ltd — Cabbo mobile v1

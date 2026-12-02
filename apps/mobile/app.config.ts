import type { ExpoConfig } from "expo/config";

// Shared identity from @water-run/core. A relative require (not a package import) keeps
// the Expo config loader happy across the pnpm workspace symlink.
const cfg = require("../../packages/core/appConfig.json");

const config: ExpoConfig = {
  name: cfg.appName,
  slug: "water-run",
  version: "1.0.0",
  scheme: cfg.scheme, // registers waterrun:// for the OSM OAuth deep-link callback
  orientation: "portrait",
  // icon.png and splash-icon.png are generated with the site's favicons from one
  // master: `pnpm --filter @water-run/site brand:icons`. Don't edit them by hand.
  icon: "./assets/icon.png",
  userInterfaceStyle: "light",
  ios: {
    supportsTablet: false,
    bundleIdentifier: cfg.appId,
    // Written into the Xcode project as DEVELOPMENT_TEAM so local archives
    // (scripts/build-ipa.sh) sign automatically against this team.
    appleTeamId: "4328AG5SK7",
    infoPlist: {
      ITSAppUsesNonExemptEncryption: false,
      // Background location so a run keeps tracking with the screen locked.
      UIBackgroundModes: ["location"],
      NSLocationWhenInUseUsageDescription:
        "Water Run shows your position on the map and guides you to each survey point.",
      NSLocationAlwaysAndWhenInUseUsageDescription:
        "During an active run Water Run keeps recording your route and guiding you even when the screen is locked. Location is never collected outside an active run.",
    },
    // Mirrors App Store Connect's App Privacy declarations so Xcode's Privacy
    // Report and PrivacyInfo.xcprivacy stay in step across prebuilds.
    privacyManifests: {
      NSPrivacyTracking: false,
      NSPrivacyCollectedDataTypes: [
        {
          NSPrivacyCollectedDataType: "NSPrivacyCollectedDataTypePreciseLocation",
          NSPrivacyCollectedDataTypeLinked: false,
          NSPrivacyCollectedDataTypeTracking: false,
          NSPrivacyCollectedDataTypePurposes: ["NSPrivacyCollectedDataTypePurposeAppFunctionality"],
        },
        {
          NSPrivacyCollectedDataType: "NSPrivacyCollectedDataTypeUserID",
          NSPrivacyCollectedDataTypeLinked: true,
          NSPrivacyCollectedDataTypeTracking: false,
          NSPrivacyCollectedDataTypePurposes: ["NSPrivacyCollectedDataTypePurposeAppFunctionality"],
        },
        {
          NSPrivacyCollectedDataType: "NSPrivacyCollectedDataTypeOtherUserContent",
          NSPrivacyCollectedDataTypeLinked: true,
          NSPrivacyCollectedDataTypeTracking: false,
          NSPrivacyCollectedDataTypePurposes: ["NSPrivacyCollectedDataTypePurposeAppFunctionality"],
        },
      ],
    },
  },
  android: {
    package: cfg.appId,
    permissions: ["ACCESS_COARSE_LOCATION", "ACCESS_FINE_LOCATION", "ACCESS_BACKGROUND_LOCATION"],
  },
  plugins: [
    "expo-router",
    "@maplibre/maplibre-react-native",
    [
      "expo-location",
      {
        locationWhenInUsePermission:
          "Water Run shows your position on the map and guides you to each survey point.",
        locationAlwaysAndWhenInUsePermission:
          "During an active run Water Run keeps recording your route and guiding you even when the screen is locked.",
        isAndroidBackgroundLocationEnabled: true,
      },
    ],
    "expo-notifications",
    "expo-secure-store",
    "expo-sqlite",
    "expo-sharing",
    "expo-font",
    "expo-image",
    "expo-status-bar",
    "expo-web-browser",
    [
      // The run's Live Activity (src/widgets/RunProgressActivity). It registers
      // at runtime and the plugin's own Live Activity target renders it, so it
      // takes no `widgets` entry; that list is for home and Lock Screen widgets.
      // The plugin adds a widget extension target and an app group shared
      // with it. Both identifiers are the plugin's defaults, set here so they
      // are a decision rather than a build warning.
      "expo-widgets",
      {
        bundleIdentifier: `${cfg.appId}.ExpoWidgetsTarget`,
        groupIdentifier: `group.${cfg.appId}`,
      },
    ],
    [
      "expo-splash-screen",
      {
        // The icon's own tile colour, so launch reads as the icon opening up.
        backgroundColor: cfg.iconBackground,
        image: "./assets/splash-icon.png",
        imageWidth: 180,
      },
    ],
  ],
  experiments: { typedRoutes: true },
  // No EAS project yet: the old one was bound to the slug "rosm". Run `eas init`
  // (logged in) once to create the water-run project; it writes
  // extra.eas.projectId here.
};

export default config;

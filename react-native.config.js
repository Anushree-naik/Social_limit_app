module.exports = {
  dependencies: {
    // react-native-health is incompatible with RN 0.85's prebuilt core
    // (RCT_REMOVE_LEGACY_ARCH=1). Exclude from auto-linking for simulator
    // builds; wire it in manually when targeting a real device + HealthKit.
    'react-native-health': {
      platforms: {
        ios: null,
      },
    },
  },
};

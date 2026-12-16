// Ads are switched off for now. Version 17.6 of react-native-google-mobile-ads crashes on
// Android when a banner is created (its 'unitId' prop reaches native code as a map).
// When AdMob is set up, add a version that passes the emulator device test, then restore
// the banner component from git history (commit 128efc0).
export const initAds = () => Promise.resolve(false);
export const AdBanner = () => null;

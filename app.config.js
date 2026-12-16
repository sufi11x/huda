// Extends app.json: version code comes from the CI run number so every build can be
// uploaded to Google Play (each upload needs a higher versionCode). Real AdMob IDs come
// from the build environment; without them Google's test ads are used.
module.exports = ({ config }) => {
  const run = parseInt(process.env.VERSION_CODE || '0', 10);
  const plugins = (config.plugins || []).map((p) =>
    Array.isArray(p) && p[0] === 'react-native-google-mobile-ads' && process.env.ADMOB_APP_ID ? [p[0], { ...p[1], androidAppId: process.env.ADMOB_APP_ID }] : p
  );
  return {
    ...config,
    version: process.env.APP_VERSION || config.version,
    android: { ...config.android, versionCode: run > 0 ? run : config.android.versionCode },
    plugins: [...plugins, './plugins/withReleaseSigning'],
    extra: { ...(config.extra || {}), admobBanner: process.env.ADMOB_BANNER_ID || null },
  };
};

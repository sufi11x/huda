// Quran and tafsir data ship as plain asset files (.qdat = JSON text) so they stay out of
// the JS bundle and are read only when a surah is opened.
const { getDefaultConfig } = require('expo/metro-config');
const config = getDefaultConfig(__dirname);
config.resolver.assetExts.push('qdat');
module.exports = config;

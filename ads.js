// Banner ads. Shown only on utility screens (prayer times, Qibla, calendar, zakat, trackers,
// More and Settings); never on the Quran, prayer guides, duas, adhkar, dhikr, hadith or 99 Names.
// Ads are limited to the "G" (general audiences) rating. Also block gambling, alcohol, dating and
// similar categories in the AdMob console (Blocking controls).
import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import Constants from 'expo-constants';
import mobileAds, { BannerAd, BannerAdSize, TestIds, MaxAdContentRating, AdsConsent } from 'react-native-google-mobile-ads';

const BANNER_ID = Constants.expoConfig?.extra?.admobBanner || TestIds.ADAPTIVE_BANNER;
let ready = null;

export function initAds() {
  if (ready) return ready;
  ready = (async () => {
    try {
      // asks for consent where the law requires it (EEA, UK), otherwise returns at once
      await AdsConsent.gatherConsent().catch(() => {});
      const { canRequestAds } = await AdsConsent.getConsentInfo().catch(() => ({ canRequestAds: true }));
      await mobileAds().setRequestConfiguration({ maxAdContentRating: MaxAdContentRating.G, tagForChildDirectedTreatment: false });
      await mobileAds().initialize();
      return canRequestAds !== false;
    } catch (e) {
      return false;
    }
  })();
  return ready;
}

export function AdBanner({ style }) {
  const [ok, setOk] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    initAds().then((v) => live && setOk(v));
    return () => (live = false);
  }, []);
  if (!ok || failed) return null;
  return (
    <View style={[{ alignItems: 'center', marginTop: 8, marginBottom: 4 }, style]}>
      <BannerAd unitId={BANNER_ID} size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER} requestOptions={{ requestNonPersonalizedAdsOnly: false }} onAdFailedToLoad={() => setFailed(true)} />
    </View>
  );
}

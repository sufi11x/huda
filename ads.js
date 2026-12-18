// Ads in Huda.
// - One native ad card on Home and on More. Never on the Quran, Mushaf, adhkar, duas, tasbih,
//   Qibla, prayer guides while in use, hadith or 99 Names.
// - One full-screen (interstitial) ad only at a natural break: after finishing a Learn guide or
//   leaving the Zakat calculator. At most once every 5 minutes, at most 6 a day, and never in the
//   first 2 minutes after the app opens.
// - Ads are limited to the "G" (general audiences) rating. Sensitive categories are also blocked
//   in the AdMob console (Blocking controls).
// Every call is wrapped so a problem in the ad library can never close the app.
import React, { Component, useEffect, useState } from 'react';
import { View, Text, Image } from 'react-native';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import mobileAds, {
  AdsConsent, MaxAdContentRating, TestIds, InterstitialAd, AdEventType,
  NativeAd, NativeAdView, NativeAsset, NativeAssetType, NativeMediaView,
} from 'react-native-google-mobile-ads';
import { C, F } from './ui';

const extra = Constants.expoConfig?.extra || {};
const NATIVE_ID = __DEV__ ? TestIds.NATIVE : extra.admobNative || TestIds.NATIVE;
const INTER_ID = __DEV__ ? TestIds.INTERSTITIAL : extra.admobInterstitial || TestIds.INTERSTITIAL;

const GAP_MS = 5 * 60 * 1000; // 5 minutes between full-screen ads
const PER_DAY = 6;
const WARMUP_MS = 2 * 60 * 1000; // no full-screen ad in the first 2 minutes
const started = Date.now();

let ready = null;
export function initAds() {
  if (ready) return ready;
  ready = (async () => {
    try {
      // asks for consent where the law requires it (EEA, UK, Switzerland); elsewhere returns at once
      await AdsConsent.gatherConsent().catch(() => {});
      const info = await AdsConsent.getConsentInfo().catch(() => ({ canRequestAds: true }));
      if (info && info.canRequestAds === false) return false;
      await mobileAds().setRequestConfiguration({ maxAdContentRating: MaxAdContentRating.G, tagForChildDirectedTreatment: false, tagForUnderAgeOfConsent: false });
      await mobileAds().initialize();
      loadInterstitial();
      return true;
    } catch (e) {
      return false;
    }
  })();
  return ready;
}

// Shown in Settings for people in regions with a consent form, so they can change their choice.
export async function privacyOptionsRequired() {
  try {
    const info = await AdsConsent.getConsentInfo();
    return info?.privacyOptionsRequirementStatus === 'REQUIRED';
  } catch (e) {
    return false;
  }
}
export function openPrivacyOptions() {
  try {
    return AdsConsent.showPrivacyOptionsForm().catch(() => {});
  } catch (e) {
    return Promise.resolve();
  }
}

// ---------- full-screen ad ----------
let inter = null;
let interLoaded = false;
let interShowing = false;
function loadInterstitial() {
  try {
    if (!inter) {
      inter = InterstitialAd.createForAdRequest(INTER_ID);
      inter.addAdEventListener(AdEventType.LOADED, () => (interLoaded = true));
      inter.addAdEventListener(AdEventType.ERROR, () => {
        interLoaded = false;
        setTimeout(() => safeLoad(), 60 * 1000);
      });
      inter.addAdEventListener(AdEventType.CLOSED, () => {
        interShowing = false;
        interLoaded = false;
        safeLoad();
      });
    }
    safeLoad();
  } catch (e) {}
}
function safeLoad() {
  try {
    if (inter && !interLoaded) inter.load();
  } catch (e) {}
}

const dayKey = () => new Date().toISOString().slice(0, 10);
// Call at a natural break. Shows a full-screen ad only if every limit allows it.
export async function maybeShowInterstitial() {
  try {
    if (interShowing || !interLoaded || !inter) return false;
    if (Date.now() - started < WARMUP_MS) return false;
    const raw = await AsyncStorage.getItem('huda:adcap');
    const cap = raw ? JSON.parse(raw) : {};
    const today = dayKey();
    const count = cap.day === today ? cap.count || 0 : 0;
    if (count >= PER_DAY) return false;
    if (cap.last && Date.now() - cap.last < GAP_MS) return false;
    interShowing = true;
    await AsyncStorage.setItem('huda:adcap', JSON.stringify({ day: today, count: count + 1, last: Date.now() }));
    await inter.show();
    return true;
  } catch (e) {
    interShowing = false;
    return false;
  }
}

// ---------- native ad card ----------
class Quiet extends Component {
  state = { broken: false };
  static getDerivedStateFromError() {
    return { broken: true };
  }
  componentDidCatch() {}
  render() {
    return this.state.broken ? null : this.props.children;
  }
}

function NativeCard({ style }) {
  const [ad, setAd] = useState(null);
  useEffect(() => {
    let live = true;
    let loaded = null;
    initAds().then(async (ok) => {
      if (!ok || !live) return;
      try {
        loaded = await NativeAd.createForAdRequest(NATIVE_ID, { startVideoMuted: true });
        if (live) setAd(loaded);
        else loaded.destroy();
      } catch (e) {}
    });
    return () => {
      live = false;
      try {
        loaded && loaded.destroy();
      } catch (e) {}
    };
  }, []);
  if (!ad) return null;
  const ratio = ad.mediaContent?.aspectRatio > 0 ? ad.mediaContent.aspectRatio : 16 / 9;
  return (
    <NativeAdView nativeAd={ad} style={[{ backgroundColor: C.card, borderRadius: 18, borderWidth: 1, borderColor: C.line, padding: 14, marginTop: 14 }, style]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        {ad.icon?.url ? (
          <NativeAsset assetType={NativeAssetType.ICON}>
            <Image source={{ uri: ad.icon.url }} style={{ width: 40, height: 40, borderRadius: 10 }} />
          </NativeAsset>
        ) : null}
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={{ backgroundColor: C.goldSoft, borderRadius: 4, paddingHorizontal: 5, paddingVertical: 1 }}>
              <Text style={{ fontFamily: F.b, fontSize: 10, color: C.gold }}>Ad</Text>
            </View>
            {ad.advertiser ? (
              <NativeAsset assetType={NativeAssetType.ADVERTISER}>
                <Text numberOfLines={1} style={{ fontFamily: F.m, fontSize: 11.5, color: C.faint, flexShrink: 1 }}>{ad.advertiser}</Text>
              </NativeAsset>
            ) : null}
          </View>
          <NativeAsset assetType={NativeAssetType.HEADLINE}>
            <Text numberOfLines={2} style={{ fontFamily: F.s, fontSize: 14.5, color: C.text, marginTop: 2 }}>{ad.headline}</Text>
          </NativeAsset>
        </View>
      </View>
      {ad.body ? (
        <NativeAsset assetType={NativeAssetType.BODY}>
          <Text numberOfLines={2} style={{ fontFamily: F.r, fontSize: 12.5, color: C.sub, marginTop: 8 }}>{ad.body}</Text>
        </NativeAsset>
      ) : null}
      {ad.mediaContent ? <NativeMediaView resizeMode="cover" style={{ width: '100%', aspectRatio: ratio, maxHeight: 220, minHeight: 120, borderRadius: 12, marginTop: 10, overflow: 'hidden' }} /> : null}
      {ad.callToAction ? (
        <NativeAsset assetType={NativeAssetType.CALL_TO_ACTION}>
          <Text style={{ fontFamily: F.s, fontSize: 14, color: '#fff', backgroundColor: C.primary, borderRadius: 12, overflow: 'hidden', textAlign: 'center', paddingVertical: 11, marginTop: 12 }}>{ad.callToAction}</Text>
        </NativeAsset>
      ) : null}
    </NativeAdView>
  );
}

export function AdNative(props) {
  return (
    <Quiet>
      <NativeCard {...props} />
    </Quiet>
  );
}

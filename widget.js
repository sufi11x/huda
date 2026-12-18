// Android home-screen widget: next prayer, and today's five prayer times.
// It works the times out itself from the saved location and settings, so it stays correct
// even when the app has not been opened for days. Android refreshes it every 30 minutes.
import React from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FlexWidget, TextWidget } from 'react-native-android-widget';
import { current, fmtTime, hijri, LABEL, SALAH, nameOf } from './prayer';

export const WIDGET_NAME = 'NextPrayer';
const CFG_KEY = 'huda:prayercfg';
const EM = '#1D6B56';
const SOFT = '#E5F0EA';
const TEXT = '#1C2925';
const SUB = '#5E6A66';
const BG = '#FFFFFF';

export function build(cfg, now = new Date()) {
  if (!cfg || cfg.lat == null) return null;
  const c = current(cfg, now);
  const t = (d) => fmtTime(d, cfg.tz, cfg.h24);
  const nextAt = c.next.at;
  const mins = Math.max(0, Math.round((nextAt - now) / 60000));
  const h = hijri(now, cfg.hijriAdjust);
  return {
    next: nameOf(c.next.name, c.next.at, cfg.tz),
    nextTime: t(nextAt),
    inText: mins >= 60 ? `in ${Math.floor(mins / 60)}h ${mins % 60}m` : `in ${mins}m`,
    hijri: `${h.d} ${h.monthName}`,
    list: SALAH.map((k) => ({ k, label: nameOf(k, now, cfg.tz), time: t(c.today[k]), next: c.next.name === k && +c.next.at === +c.today[k] })),
  };
}

export function NextPrayerWidget({ data, width = 250, height = 110 }) {
  const d = data;
  const roomy = height >= 160;
  if (!d)
    return (
      <FlexWidget clickAction="OPEN_APP" style={{ height: 'match_parent', width: 'match_parent', backgroundColor: BG, borderRadius: 22, padding: 16, justifyContent: 'center' }}>
        <TextWidget text="Huda" style={{ fontSize: 15, color: EM, fontFamily: 'Inter_600SemiBold' }} />
        <TextWidget text="Open the app to set your location" style={{ fontSize: 12, color: SUB, marginTop: 4 }} />
      </FlexWidget>
    );
  return (
    <FlexWidget clickAction="OPEN_APP" style={{ height: 'match_parent', width: 'match_parent', backgroundColor: BG, borderRadius: 22, padding: 14, flexDirection: 'column', justifyContent: roomy ? 'flex-start' : 'center' }}>
      <FlexWidget style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: 'match_parent', backgroundColor: EM, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10 }}>
        <FlexWidget style={{ flexDirection: 'column' }}>
          <TextWidget text={`Next · ${d.inText}`} style={{ fontSize: 11, color: '#CFE4DA', fontFamily: 'Inter_500Medium' }} />
          <TextWidget text={d.next} style={{ fontSize: width < 200 ? 18 : 22, color: '#FFFFFF', fontFamily: 'Inter_800ExtraBold' }} />
        </FlexWidget>
        <TextWidget text={d.nextTime} style={{ fontSize: width < 200 ? 16 : 20, color: '#FFFFFF', fontFamily: 'Inter_600SemiBold' }} />
      </FlexWidget>
      {roomy && (
        <FlexWidget style={{ flexDirection: 'column', width: 'match_parent', marginTop: 8 }}>
          {d.list.map((p) => (
            <FlexWidget key={p.k} style={{ flexDirection: 'row', justifyContent: 'space-between', width: 'match_parent', paddingHorizontal: 8, paddingVertical: 3, backgroundColor: p.next ? SOFT : BG, borderRadius: 8 }}>
              <TextWidget text={p.label} style={{ fontSize: 13, color: p.next ? EM : TEXT, fontFamily: p.next ? 'Inter_600SemiBold' : 'Inter_500Medium' }} />
              <TextWidget text={p.time} style={{ fontSize: 13, color: p.next ? EM : TEXT, fontFamily: 'Inter_600SemiBold' }} />
            </FlexWidget>
          ))}
        </FlexWidget>
      )}
      {!roomy && <TextWidget text={d.hijri} style={{ fontSize: 11, color: SUB, marginTop: 6, fontFamily: 'Inter_500Medium' }} />}
    </FlexWidget>
  );
}

async function readCfg() {
  try {
    return JSON.parse((await AsyncStorage.getItem(CFG_KEY)) || 'null');
  } catch (e) {
    return null;
  }
}

export async function widgetTaskHandler(props) {
  const { widgetInfo, widgetAction, renderWidget } = props;
  if (widgetAction === 'WIDGET_DELETED' || widgetInfo.widgetName !== WIDGET_NAME) return;
  let data = null;
  try {
    data = build(await readCfg());
  } catch (e) {}
  renderWidget(<NextPrayerWidget data={data} width={widgetInfo.width} height={widgetInfo.height} />);
}

// Called by the app when times or settings change, and by the daily background task.
export async function refreshWidget(cfg) {
  if (Platform.OS !== 'android') return;
  try {
    const data = build(cfg || (await readCfg()));
    const { requestWidgetUpdate } = require('react-native-android-widget');
    await requestWidgetUpdate({
      widgetName: WIDGET_NAME,
      renderWidget: (info) => <NextPrayerWidget data={data} width={info.width} height={info.height} />,
      widgetNotFound: () => {},
    });
  } catch (e) {}
}

// Prayer alerts. Each one is an Android "alarm clock" alarm, so the system never delays it,
// and they are re-planned every day (and on travel) so times always follow your location.
import * as Notifications from 'expo-notifications';
import * as TaskManager from 'expo-task-manager';
import * as BackgroundTask from 'expo-background-task';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { timesFor, endOf, SALAH, LABEL, fmtTime, nameOf } from './prayer';

export const DAYS_AHEAD = 4;
const TASK = 'huda-reschedule';
const CFG_KEY = 'huda:prayercfg'; // what the background task needs, saved by the app

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
});

export async function setupChannels() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync('adhan', {
    name: 'Prayer time (adhan)',
    description: 'At the start of each prayer',
    importance: Notifications.AndroidImportance.MAX,
    sound: 'default',
    vibrationPattern: [0, 400, 200, 400],
    lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
    bypassDnd: false,
  });
  await Notifications.setNotificationChannelAsync('before', {
    name: 'Before prayer',
    description: 'A reminder a few minutes before each prayer',
    importance: Notifications.AndroidImportance.HIGH,
    sound: 'default',
  });
  await Notifications.setNotificationChannelAsync('ending', {
    name: 'Prayer time ending',
    description: 'When the time for a prayer is about to end',
    importance: Notifications.AndroidImportance.HIGH,
    sound: 'default',
  });
  await Notifications.setNotificationChannelAsync('reminders', {
    name: 'Adhkar & habits',
    description: 'Morning and evening adhkar, Quran goal',
    importance: Notifications.AndroidImportance.DEFAULT,
  });
}

export async function notifPermission(ask = false) {
  let p = await Notifications.getPermissionsAsync();
  if (!p.granted && ask) p = await Notifications.requestPermissionsAsync();
  return p.granted;
}
export async function exactAlarmAllowed() {
  try {
    return (await Notifications.getExactAlarmPermissionsAsync()).granted;
  } catch (e) {
    return true;
  }
}
export async function askExactAlarms() {
  try {
    return (await Notifications.requestExactAlarmPermissionsAsync()).granted;
  } catch (e) {
    return false;
  }
}

// cfg: { lat, lng, tz, method, madhab, adjust, highLat, hijriAdjust, alerts }
// alerts: { fajr:{adhan,before,ending}, ... , beforeMin, endingMin }
export function plan(cfg, from = new Date(), days = DAYS_AHEAD) {
  const out = [];
  const a = cfg.alerts || {};
  const beforeMin = a.beforeMin ?? 15;
  const endingMin = a.endingMin ?? 20;
  for (let i = 0; i < days; i++) {
    const day = new Date(from.getTime() + i * 86400000);
    const t = timesFor(cfg, day);
    const t2 = timesFor(cfg, new Date(day.getTime() + 86400000));
    if (!t) continue;
    for (const k of SALAH) {
      const on = a[k] || { adhan: true, before: false, ending: k === 'fajr' || k === 'asr' };
      const at = t[k];
      const ends = endOf(k, t, t2);
      const time = fmtTime(at, cfg.tz);
      if (on.adhan) out.push({ at, channel: 'adhan', alarm: true, title: `${nameOf(k, at, cfg.tz)} · ${time}`, body: k === 'fajr' ? 'It is time for Fajr. Prayer is better than sleep.' : `It is time for ${nameOf(k, at, cfg.tz)}.`, data: { prayer: k } });
      if (on.before && beforeMin > 0) out.push({ at: new Date(at - beforeMin * 60000), channel: 'before', title: `${nameOf(k, at, cfg.tz)} in ${beforeMin} minutes`, body: `${nameOf(k, at, cfg.tz)} begins at ${time}.`, data: { prayer: k } });
      if (on.ending && ends && endingMin > 0) {
        const warn = new Date(ends - endingMin * 60000);
        if (warn > at) out.push({ at: warn, channel: 'ending', title: k === 'isha' ? `Midnight in ${endingMin} minutes` : `${LABEL[k]} time ends in ${endingMin} minutes`, body: k === 'isha' ? `The best time for Isha ends at midnight (${fmtTime(ends, cfg.tz)}). Pray it if you haven't yet.` : `If you haven't prayed ${LABEL[k]} yet, there's still time until ${fmtTime(ends, cfg.tz)}.`, data: { prayer: k } });
      }
    }
    // gentle reminders that follow the prayer times
    const r = cfg.reminders || {};
    const rem = (at, title, body, kind) => out.push({ at, channel: 'reminders', title, body, data: { reminder: kind } });
    if (r.morning) rem(new Date(t.fajr.getTime() + 20 * 60000), 'Morning adhkar', 'Start your day with the remembrance of Allah. It takes about 10 minutes.', 'morning');
    if (r.evening) rem(new Date(t.asr.getTime() + 30 * 60000), 'Evening adhkar', 'Your evening adhkar are ready. Protect yourself until the morning.', 'evening');
    if (r.quran) rem(new Date(t.isha.getTime() + 45 * 60000), 'Your Quran for today', 'A few minutes with the Quran before you sleep.', 'quran');
    const wd = new Intl.DateTimeFormat('en-US', { timeZone: cfg.tz, weekday: 'short' }).format(t.dhuhr);
    if (r.jumuah !== false && wd === 'Fri') {
      rem(new Date(t.dhuhr.getTime() - 60 * 60000), 'Jumu‘ah in 1 hour', 'Take a bath, wear your best clothes and go early to the masjid. The earlier you go, the greater the reward.', 'jumuah');
      rem(new Date(t.maghrib.getTime() - 45 * 60000), 'The hour of acceptance', 'The last hour of Friday before Maghrib: a time when dua is answered. Ask Allah for what you need.', 'friday-dua');
    }
    if (r.kahf && wd === 'Fri') rem(new Date(t.sunrise.getTime() + 2 * 3600000), 'Jumu‘ah Mubarak', 'Recite Surah Al-Kahf today, and send many blessings on the Prophet ﷺ.', 'kahf');
  }
  const now = Date.now() + 5000;
  return out.filter((x) => x.at.getTime() > now).sort((x, y) => x.at - y.at);
}

let busy = false;
export async function reschedule(cfg) {
  if (!cfg || cfg.lat == null || busy) return 0;
  busy = true;
  try {
    await AsyncStorage.setItem(CFG_KEY, JSON.stringify(cfg));
    if (Platform.OS === 'android') require('./widget').refreshWidget(cfg);
    if (!(await notifPermission(false))) return 0;
    const all = await Notifications.getAllScheduledNotificationsAsync();
    await Promise.all(all.filter((n) => n.content?.data?.huda === 'prayer').map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)));
    const list = plan(cfg);
    for (const n of list) {
      await Notifications.scheduleNotificationAsync({
        content: { title: n.title, body: n.body, data: { ...n.data, huda: 'prayer' }, sound: 'default', priority: 'max' },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: n.at, channelId: n.channel, ...(n.alarm ? { delivery: 'alarmClock' } : {}) },
      });
    }
    await AsyncStorage.setItem('huda:scheduledAt', String(Date.now()));
    return list.length;
  } finally {
    busy = false;
  }
}

// Adhkar / habit reminders at fixed times of day (they don't depend on location).
export async function scheduleDaily(id, hour, minute, title, body) {
  await Notifications.cancelScheduledNotificationAsync(id).catch(() => {});
  if (hour == null) return;
  await Notifications.scheduleNotificationAsync({
    identifier: id,
    content: { title, body, data: { huda: 'daily' } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId: 'reminders' },
  });
}

// Daily background top-up, so alerts never run out even if the app isn't opened for days.
TaskManager.defineTask(TASK, async () => {
  try {
    const cfg = JSON.parse((await AsyncStorage.getItem(CFG_KEY)) || 'null');
    if (cfg) await reschedule(cfg);
    return BackgroundTask.BackgroundTaskResult.Success;
  } catch (e) {
    return BackgroundTask.BackgroundTaskResult.Failed;
  }
});
export async function registerBackground() {
  try {
    const st = await BackgroundTask.getStatusAsync();
    if (st !== BackgroundTask.BackgroundTaskStatus.Available) return;
    if (!(await TaskManager.isTaskRegisteredAsync(TASK))) await BackgroundTask.registerTaskAsync(TASK, { minimumInterval: 12 * 60 });
  } catch (e) {}
}

// ── reliability: is anything on the phone stopping alerts from arriving on time?
export async function batteryRestricted() {
  if (Platform.OS !== 'android') return false;
  try {
    const Battery = require('expo-battery');
    return await Battery.isBatteryOptimizationEnabledAsync();
  } catch (e) {
    return false;
  }
}
// opens the phone's battery optimisation list (Huda → Don't optimise / Unrestricted)
export async function openBatterySettings() {
  try {
    const IntentLauncher = require('expo-intent-launcher');
    await IntentLauncher.startActivityAsync(IntentLauncher.ActivityAction.IGNORE_BATTERY_OPTIMIZATION_SETTINGS);
  } catch (e) {
    const { Linking } = require('react-native');
    Linking.openSettings().catch(() => {});
  }
}
export async function reliability() {
  const [notifs, exact, battery] = await Promise.all([notifPermission(false), exactAlarmAllowed(), batteryRestricted()]);
  return { notifs, exact, battery, ok: notifs && exact && !battery };
}
// a test adhan alert in 10 seconds, delivered the same way as real ones
export async function testAlert() {
  if (!(await notifPermission(true))) return false;
  await Notifications.scheduleNotificationAsync({
    content: { title: 'Test alert from Huda', body: 'If you can see and hear this, your prayer alerts are working.', sound: 'default', data: { huda: 'test' } },
    trigger: Platform.OS === 'android'
      ? { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(Date.now() + 10000), channelId: 'adhan', delivery: 'alarmClock' }
      : { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(Date.now() + 10000) },
  });
  return true;
}
// re-plan if the last plan is older than `hours`
export async function rescheduleIfStale(cfg, hours = 6) {
  try {
    const at = Number((await AsyncStorage.getItem('huda:scheduledAt')) || 0);
    if (Date.now() - at > hours * 3600000) await reschedule(cfg);
  } catch (e) {}
}

// "Report a mistake": opens an email with the exact reference already filled in.
import { Linking, Alert } from 'react-native';
import Constants from 'expo-constants';

export const SUPPORT_EMAIL = 'sufyansadiq2008@gmail.com';

export function reportMistake(where, ref, text) {
  const v = Constants.expoConfig?.version || '';
  const subject = `Huda: possible mistake in ${where}${ref ? ` (${ref})` : ''}`;
  const body = [
    `Where: ${where}${ref ? ` — ${ref}` : ''}`,
    `App version: ${v}`,
    '',
    text ? `Text shown:\n${String(text).slice(0, 600)}` : '',
    '',
    'What looks wrong (please describe):',
    '',
  ].join('\n');
  const url = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  Linking.openURL(url).catch(() => Alert.alert('No email app found', `Please email ${SUPPORT_EMAIL} with: ${where}${ref ? ` (${ref})` : ''}.`));
}

import { Platform } from 'react-native';
import { registerRootComponent } from 'expo';
import './notify'; // defines the daily background task that keeps prayer alerts topped up
import App from './App';

registerRootComponent(App);

// draws the home-screen prayer widget (Android only)
if (Platform.OS === 'android') {
  const { registerWidgetTaskHandler } = require('react-native-android-widget');
  const { widgetTaskHandler } = require('./widget');
  registerWidgetTaskHandler(widgetTaskHandler);
}

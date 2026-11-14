import { Platform } from 'react-native';
export const colors = {
  cream: '#FFF7E9',
  navy: '#102F53',
  muted: '#73869F',
  coral: '#FA453A',
  gold: '#FFBC00',
  blue: '#0877DA',
  teal: '#269F92',
  white: '#FFFFFF',
  line: '#E9E2D7',
};
export const serif = Platform.select({ ios: 'Georgia', android: 'serif' });

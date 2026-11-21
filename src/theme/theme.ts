import { Platform } from 'react-native';
export const colors = {
  cream: '#E3F0E5',
  navy: '#143E2B',
  muted: '#496653',
  coral: '#21633E',
  gold: '#E5C76B',
  blue: '#276B57',
  teal: '#28734E',
  white: '#FFFFFF',
  tint: '#BEDDC5',
  primaryEnd: '#286342',
  accentEnd: '#398052',
  soft: '#D4E8D8',
  lightText: '#E0EFE3',
  line: '#C3D9C8',
};
export const serif = Platform.select({ ios: 'Georgia', android: 'serif' });

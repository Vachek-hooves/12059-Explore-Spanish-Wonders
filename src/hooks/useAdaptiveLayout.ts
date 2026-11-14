import { useWindowDimensions } from 'react-native';
export function useAdaptiveLayout() {
  const { width, height } = useWindowDimensions();
  const rail = width > height;
  return { width, height, rail, contentWidth: width - (rail ? 104 : 0) };
}

import { Alert, Linking, Share } from 'react-native';
export async function shareText(title: string, message: string) {
  try {
    await Share.share({ title, message });
  } catch {
    Alert.alert('Unable to share', 'Please try again.');
  }
}
export async function openLink(url: string) {
  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert(
      'Unable to open link',
      'Please check that a browser or maps app is available.',
    );
  }
}
export function confirmDelete(title: string, onDelete: () => void) {
  Alert.alert(title, 'This removes the saved item from this device.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: onDelete },
  ]);
}

import { Alert } from 'react-native';

// "Are you sure?" pop-up before an action that cannot be undone
export function confirmAction(title, buttonText, onConfirm) {
  Alert.alert(title, '', [
    { text: 'Cancel', style: 'cancel' },
    { text: buttonText, style: 'destructive', onPress: onConfirm },
  ]);
}

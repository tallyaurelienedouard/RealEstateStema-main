import Ionicons from '@expo/vector-icons/Ionicons';
import { colors } from '../theme';

export const stackScreenOptions = {
  contentStyle: { backgroundColor: colors.background },
  headerTintColor: colors.primary, // colour of the "back" arrow
};

// Tab bar with one Ionicons icon per tab
export function tabScreenOptions(icons) {
  return ({ route }) => ({
    headerShown: false, // each tab has its own stack with its own header
    tabBarActiveTintColor: colors.primary,
    tabBarInactiveTintColor: colors.muted,
    tabBarIcon: ({ color, size }) => <Ionicons name={icons[route.name]} size={size} color={color} />,
  });
}

import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import ScreenMessage from '../components/ScreenMessage';
import { useAuth } from '../context/AuthContext';
import AgentTabs from './AgentTabs';
import AuthStack from './AuthStack';
import BuyerTabs from './BuyerTabs';
import SellerTabs from './SellerTabs';

// Shows the login screens, or the tabs of the user's role.
export default function RootNavigator() {
  const { session, profile, loading, signOut } = useAuth();

  if (loading) return <ScreenMessage loading message="Loading…" />;

  let content;
  if (!session) {
    content = <AuthStack />;
  } else if (!profile) {
    content = (
      <ScreenMessage
        title="Profile not found"
        message="Your account exists but has no profile. Check that 02_auth_and_security.sql was run in Supabase."
        actionTitle="Log out"
        onAction={signOut}
      />
    );
  } else if (profile.role === 'seller') {
    content = <SellerTabs />;
  } else if (profile.role === 'agent') {
    content = <AgentTabs />;
  } else {
    content = <BuyerTabs />;
  }

  return (
    <NavigationContainer>
      {content}
      <StatusBar style="dark" />
    </NavigationContainer>
  );
}

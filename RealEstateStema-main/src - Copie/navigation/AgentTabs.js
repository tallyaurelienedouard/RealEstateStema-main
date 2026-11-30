import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AccountScreen from '../screens/AccountScreen';
import AssignedPropertiesScreen from '../screens/AssignedPropertiesScreen';
import EnquiriesInboxScreen from '../screens/EnquiriesInboxScreen';
import PropertyDetailsScreen from '../screens/PropertyDetailsScreen';
import PropertyFormScreen from '../screens/PropertyFormScreen';
import PropertyOffersScreen from '../screens/PropertyOffersScreen';
import StatisticsScreen from '../screens/StatisticsScreen';
import { stackScreenOptions, tabScreenOptions } from './options';

const Tab = createBottomTabNavigator();
const PropertiesStack = createNativeStackNavigator();
const InboxStack = createNativeStackNavigator();
const StatisticsStack = createNativeStackNavigator();
const AccountStack = createNativeStackNavigator();

function PropertiesNavigator() {
  return (
    <PropertiesStack.Navigator screenOptions={stackScreenOptions}>
      <PropertiesStack.Screen
        name="AssignedProperties"
        component={AssignedPropertiesScreen}
        options={{ title: 'Assigned properties' }}
      />
      <PropertiesStack.Screen name="PropertyDetails" component={PropertyDetailsScreen} options={{ title: 'Property' }} />
      <PropertiesStack.Screen name="PropertyForm" component={PropertyFormScreen} options={{ title: 'Edit property' }} />
      <PropertiesStack.Screen name="PropertyOffers" component={PropertyOffersScreen} options={{ title: 'Offers and requests' }} />
    </PropertiesStack.Navigator>
  );
}

function InboxNavigator() {
  return (
    <InboxStack.Navigator screenOptions={stackScreenOptions}>
      <InboxStack.Screen name="InboxHome" component={EnquiriesInboxScreen} options={{ title: 'Inbox' }} />
    </InboxStack.Navigator>
  );
}

function StatisticsNavigator() {
  return (
    <StatisticsStack.Navigator screenOptions={stackScreenOptions}>
      <StatisticsStack.Screen name="StatisticsHome" component={StatisticsScreen} options={{ title: 'Statistics' }} />
    </StatisticsStack.Navigator>
  );
}

function AccountNavigator() {
  return (
    <AccountStack.Navigator screenOptions={stackScreenOptions}>
      <AccountStack.Screen name="AccountHome" component={AccountScreen} options={{ title: 'My account' }} />
    </AccountStack.Navigator>
  );
}

// Tabs of an AGENT
export default function AgentTabs() {
  return (
    <Tab.Navigator screenOptions={tabScreenOptions({ Properties: 'briefcase', Inbox: 'chatbubbles', Statistics: 'stats-chart', Account: 'person-circle' })}>
      <Tab.Screen name="Properties" component={PropertiesNavigator} />
      <Tab.Screen name="Inbox" component={InboxNavigator} />
      <Tab.Screen name="Statistics" component={StatisticsNavigator} />
      <Tab.Screen name="Account" component={AccountNavigator} />
    </Tab.Navigator>
  );
}

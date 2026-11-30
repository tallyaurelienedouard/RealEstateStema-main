import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AccountScreen from '../screens/AccountScreen';
import MyPropertiesScreen from '../screens/MyPropertiesScreen';
import PropertyDetailsScreen from '../screens/PropertyDetailsScreen';
import PropertyFormScreen from '../screens/PropertyFormScreen';
import PropertyOffersScreen from '../screens/PropertyOffersScreen';
import { stackScreenOptions, tabScreenOptions } from './options';

const Tab = createBottomTabNavigator();
const PropertiesStack = createNativeStackNavigator();
const AccountStack = createNativeStackNavigator();

function PropertiesNavigator() {
  return (
    <PropertiesStack.Navigator screenOptions={stackScreenOptions}>
      <PropertiesStack.Screen name="MyProperties" component={MyPropertiesScreen} options={{ title: 'My properties' }} />
      <PropertiesStack.Screen name="PropertyDetails" component={PropertyDetailsScreen} options={{ title: 'Property' }} />
      <PropertiesStack.Screen
        name="PropertyForm"
        component={PropertyFormScreen}
        options={({ route }) => ({ title: route.params?.propertyId ? 'Edit property' : 'Add a property' })}
      />
      <PropertiesStack.Screen name="PropertyOffers" component={PropertyOffersScreen} options={{ title: 'Offers and requests' }} />
    </PropertiesStack.Navigator>
  );
}

function AccountNavigator() {
  return (
    <AccountStack.Navigator screenOptions={stackScreenOptions}>
      <AccountStack.Screen name="AccountHome" component={AccountScreen} options={{ title: 'My account' }} />
    </AccountStack.Navigator>
  );
}

// Tabs of a SELLER
export default function SellerTabs() {
  return (
    <Tab.Navigator screenOptions={tabScreenOptions({ 'My properties': 'business', Account: 'person-circle' })}>
      <Tab.Screen name="My properties" component={PropertiesNavigator} />
      <Tab.Screen name="Account" component={AccountNavigator} />
    </Tab.Navigator>
  );
}

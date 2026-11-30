import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AccountScreen from '../screens/AccountScreen';
import FavouritesScreen from '../screens/FavouritesScreen';
import MyActivityScreen from '../screens/MyActivityScreen';
import OfferFormScreen from '../screens/OfferFormScreen';
import PropertyDetailsScreen from '../screens/PropertyDetailsScreen';
import PropertyListScreen from '../screens/PropertyListScreen';
import RentalApplicationScreen from '../screens/RentalApplicationScreen';
import ViewingFormScreen from '../screens/ViewingFormScreen';
import { stackScreenOptions, tabScreenOptions } from './options';

const Tab = createBottomTabNavigator();
const BrowseStack = createNativeStackNavigator();
const FavouritesStack = createNativeStackNavigator();
const ActivityStack = createNativeStackNavigator();
const AccountStack = createNativeStackNavigator();

function BrowseNavigator() {
  return (
    <BrowseStack.Navigator screenOptions={stackScreenOptions}>
      <BrowseStack.Screen name="PropertyList" component={PropertyListScreen} options={{ title: 'City Estate' }} />
      <BrowseStack.Screen name="PropertyDetails" component={PropertyDetailsScreen} options={{ title: 'Property' }} />
      <BrowseStack.Screen name="OfferForm" component={OfferFormScreen} options={{ title: 'Make an offer' }} />
      <BrowseStack.Screen name="RentalApplication" component={RentalApplicationScreen} options={{ title: 'Apply to rent' }} />
      <BrowseStack.Screen name="ViewingForm" component={ViewingFormScreen} options={{ title: 'Request a viewing' }} />
    </BrowseStack.Navigator>
  );
}

function FavouritesNavigator() {
  return (
    <FavouritesStack.Navigator screenOptions={stackScreenOptions}>
      <FavouritesStack.Screen name="FavouritesHome" component={FavouritesScreen} options={{ title: 'My favourites' }} />
      <FavouritesStack.Screen name="PropertyDetails" component={PropertyDetailsScreen} options={{ title: 'Property' }} />
      <FavouritesStack.Screen name="OfferForm" component={OfferFormScreen} options={{ title: 'Make an offer' }} />
      <FavouritesStack.Screen name="RentalApplication" component={RentalApplicationScreen} options={{ title: 'Apply to rent' }} />
      <FavouritesStack.Screen name="ViewingForm" component={ViewingFormScreen} options={{ title: 'Request a viewing' }} />
    </FavouritesStack.Navigator>
  );
}

function ActivityNavigator() {
  return (
    <ActivityStack.Navigator screenOptions={stackScreenOptions}>
      <ActivityStack.Screen name="MyActivityHome" component={MyActivityScreen} options={{ title: 'My activity' }} />
    </ActivityStack.Navigator>
  );
}

function AccountNavigator() {
  return (
    <AccountStack.Navigator screenOptions={stackScreenOptions}>
      <AccountStack.Screen name="AccountHome" component={AccountScreen} options={{ title: 'My account' }} />
    </AccountStack.Navigator>
  );
}

// Tabs of a BUYER
export default function BuyerTabs() {
  return (
    <Tab.Navigator screenOptions={tabScreenOptions({ Browse: 'home', Favourites: 'heart', 'My activity': 'list', Account: 'person-circle' })}>
      <Tab.Screen name="Browse" component={BrowseNavigator} />
      <Tab.Screen name="Favourites" component={FavouritesNavigator} />
      <Tab.Screen name="My activity" component={ActivityNavigator} />
      <Tab.Screen name="Account" component={AccountNavigator} />
    </Tab.Navigator>
  );
}

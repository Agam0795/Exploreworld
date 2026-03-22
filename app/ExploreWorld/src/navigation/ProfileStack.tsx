import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import ProfileScreen from '../screens/profile/ProfileScreen';
import SettingsScreen from '../screens/profile/SettingsScreen';
import TravelJournalScreen from '../screens/profile/TravelJournalScreen';
import JournalEntryScreen from '../screens/profile/JournalEntryScreen';
import ItineraryScreen from '../screens/itinerary/ItineraryScreen';
import EmergencyScreen from '../screens/profile/EmergencyScreen';

const Stack = createStackNavigator();

const ProfileStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Profile"        component={ProfileScreen} />
    <Stack.Screen name="Settings"       component={SettingsScreen} />
    <Stack.Screen name="Journal"        component={TravelJournalScreen} />
    <Stack.Screen name="JournalEntry"   component={JournalEntryScreen} />
    <Stack.Screen name="Itinerary"      component={ItineraryScreen} />
    <Stack.Screen name="Emergency"      component={EmergencyScreen} />
  </Stack.Navigator>
);

export default ProfileStack;

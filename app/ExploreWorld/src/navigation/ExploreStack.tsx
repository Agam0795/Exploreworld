import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import ExploreScreen from '../screens/explore/ExploreScreen';
import DestinationDetailScreen from '../screens/explore/DestinationDetailScreen';
import NavigationScreen from '../screens/explore/NavigationScreen';
import LocalExperiencesScreen from '../screens/explore/LocalExperiencesScreen';

export type ExploreStackParamList = {
  Explore:           undefined;
  DestinationDetail: { id: string };
  Navigation:        { destinationId: string };
  LocalExperiences:  undefined;
};

const Stack = createStackNavigator<ExploreStackParamList>();

const ExploreStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Explore"           component={ExploreScreen} />
    <Stack.Screen name="DestinationDetail" component={DestinationDetailScreen} />
    <Stack.Screen name="Navigation"        component={NavigationScreen} />
    <Stack.Screen name="LocalExperiences"  component={LocalExperiencesScreen} />
  </Stack.Navigator>
);

export default ExploreStack;

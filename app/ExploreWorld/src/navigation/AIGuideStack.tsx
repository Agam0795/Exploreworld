import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import AIGuideScreen from '../screens/ai-guide/AIGuideScreen';

const Stack = createStackNavigator();

const AIGuideStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="AIGuide" component={AIGuideScreen} />
  </Stack.Navigator>
);

export default AIGuideStack;

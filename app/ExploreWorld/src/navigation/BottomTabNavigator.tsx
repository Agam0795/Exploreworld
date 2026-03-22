import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import CustomTabBar from '../components/common/CustomTabBar';
import HomeStack from './HomeStack';
import ExploreStack from './ExploreStack';
import BookingsStack from './BookingsStack';
import AIGuideStack from './AIGuideStack';
import ProfileStack from './ProfileStack';

const Tab = createBottomTabNavigator();

const BottomTabNavigator = () => (
  <Tab.Navigator
    tabBar={props => <CustomTabBar {...props} />}
    screenOptions={{ headerShown: false }}
  >
    <Tab.Screen name="HomeTab"     component={HomeStack} />
    <Tab.Screen name="ExploreTab"  component={ExploreStack} />
    <Tab.Screen name="BookingsTab" component={BookingsStack} />
    <Tab.Screen name="AIGuideTab"  component={AIGuideStack} />
    <Tab.Screen name="ProfileTab"  component={ProfileStack} />
  </Tab.Navigator>
);

export default BottomTabNavigator;

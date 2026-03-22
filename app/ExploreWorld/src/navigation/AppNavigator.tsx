import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setUser } from '../store/slices/authSlice';
import { fetchBookings, clearBookings } from '../store/slices/bookingsSlice';
import { onAuthChange } from '../services/firebase/auth';
import BottomTabNavigator from './BottomTabNavigator';

// Auth screens
import SplashScreen from '../screens/onboarding/SplashScreen';
import OnboardingScreen from '../screens/onboarding/OnboardingScreen';
import PreferenceQuizScreen from '../screens/onboarding/PreferenceQuizScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import SignUpScreen from '../screens/auth/SignUpScreen';

// Linking config for deep links
const linking = {
  prefixes: ['exploreworld://', 'https://exploreworld.app'],
  config: {
    screens: {
      MainApp: {
        screens: {
          ExploreTab: {
            screens: {
              DestinationDetail: 'destination/:id',
              HotelDetail: 'hotel/:id',
            },
          },
        },
      },
    },
  },
};

const Stack = createStackNavigator();

const AppNavigator = () => {
  const dispatch = useAppDispatch();
  const { user, isLoading, isOnboarded } = useAppSelector(s => s.auth);

  useEffect(() => {
    const unsubscribe = onAuthChange(firebaseUser => {
      if (firebaseUser) {
        dispatch(setUser({
          uid:         firebaseUser.uid,
          email:       firebaseUser.email,
          displayName: firebaseUser.displayName,
          photoURL:    firebaseUser.photoURL,
        }));
        // Load this user's bookings from the backend
        dispatch(fetchBookings());
      } else {
        dispatch(setUser(null));
        dispatch(clearBookings());
      }
    });
    return unsubscribe;
  }, [dispatch]);

  if (isLoading) return <SplashScreen />;

  return (
    <NavigationContainer linking={linking as any}>
      <Stack.Navigator screenOptions={{ headerShown: false, gestureEnabled: true }}>
        {!isOnboarded ? (
          // Onboarding flow
          <>
            <Stack.Screen name="Onboarding"  component={OnboardingScreen} />
            <Stack.Screen name="PreferenceQuiz" component={PreferenceQuizScreen} />
            <Stack.Screen name="Login"       component={LoginScreen} />
            <Stack.Screen name="SignUp"      component={SignUpScreen} />
          </>
        ) : !user ? (
          // Auth flow
          <>
            <Stack.Screen name="Login"   component={LoginScreen} />
            <Stack.Screen name="SignUp"  component={SignUpScreen} />
          </>
        ) : (
          // Main app
          <Stack.Screen name="MainApp" component={BottomTabNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;

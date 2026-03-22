import React, { useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Animated,
  Dimensions,
  Text,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppSelector, useAppDispatch } from '../../store/hooks';
import { setOnboarded } from '../../store/slices/authSlice';
import { colors } from '../../theme';

const { width, height } = Dimensions.get('window');

const SplashScreen: React.FC = () => {
  const scale   = useRef(new Animated.Value(0.5)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const navigation = useNavigation<any>();
  const dispatch   = useAppDispatch();
  const { isOnboarded, user } = useAppSelector(s => s.auth);

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.spring(scale, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
      ]),
      Animated.delay(1200),
    ]).start(() => {
      if (user) {
        navigation.replace('MainApp');
      } else if (isOnboarded) {
        navigation.replace('Login');
      } else {
        navigation.replace('Onboarding');
      }
    });
  }, []);

  return (
    <LinearGradient
      colors={[colors.emeraldDark, colors.emerald, colors.emeraldLight]}
      style={styles.container}
    >
      <Animated.View
        style={[styles.logoContainer, { transform: [{ scale }], opacity }]}
      >
        <Text style={styles.globe}>🌍</Text>
        <Text style={styles.appName}>ExploreWorld</Text>
        <Text style={styles.tagline}>Your world, your journey</Text>
      </Animated.View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoContainer: {
    alignItems: 'center',
  },
  globe: {
    fontSize: 80,
    marginBottom: 16,
  },
  appName: {
    fontSize: 42,
    fontWeight: '800',
    color: colors.cream,
    letterSpacing: -1,
    marginBottom: 8,
  },
  tagline: {
    fontSize: 16,
    color: 'rgba(254,250,224,0.75)',
    letterSpacing: 1,
  },
});

export default SplashScreen;

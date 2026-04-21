import React, { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import useAuthStore from '../store/useAuthStore';
import { colors, fonts } from '../theme';
import { FeedIcon, MapPinIcon, RequestsIcon, ProfileIcon, ShieldIcon } from '../components/TabIcons';

import AadhaarScreen  from '../screens/auth/AadhaarScreen';
import OTPScreen      from '../screens/auth/OTPScreen';
import PhoneScreen    from '../screens/auth/PhoneScreen';
import PhoneOTPScreen from '../screens/auth/PhoneOTPScreen';

import OnboardingScreen from '../screens/onboarding/OnboardingScreen';

import FeedScreen         from '../screens/main/FeedScreen';
import MapScreen          from '../screens/main/MapScreen';
import ProfileScreen      from '../screens/main/ProfileScreen';
import MyRequestsScreen   from '../screens/main/MyRequestsScreen';
import CreatePingScreen   from '../screens/main/CreatePingScreen';
import ChatScreen         from '../screens/main/ChatScreen';
import QRGenerateScreen   from '../screens/main/QRGenerateScreen';
import QRScanScreen       from '../screens/main/QRScanScreen';
import HandshakeSuccessScreen from '../screens/main/HandshakeSuccessScreen';
import PingDetailScreen   from '../screens/main/PingDetailScreen';
import SafeZonesScreen    from '../screens/main/SafeZonesScreen';
import TingleScreen       from '../screens/main/TingleScreen';

const Stack = createNativeStackNavigator();
const Tab   = createBottomTabNavigator();

const darkTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.bg,
    card: colors.bg1,
    text: colors.textPrimary,
    border: colors.border,
    primary: colors.crimson,
  },
};

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.bg0,
          borderTopColor: colors.line2,
          borderTopWidth: 1,
          height: 64,
          paddingTop: 6,
          paddingBottom: 10,
        },
        tabBarActiveTintColor: colors.crimson,
        tabBarInactiveTintColor: colors.fgDim,
        tabBarLabelStyle: {
          fontFamily: fonts.monoBold,
          fontSize: 8.5,
          letterSpacing: 1.2,
          textTransform: 'uppercase',
        },
      }}
    >
      <Tab.Screen name="Map"       component={MapScreen}       options={{ title: 'PULSE', tabBarIcon: ({ color }) => <MapPinIcon color={color} /> }} />
      <Tab.Screen name="Feed"      component={FeedScreen}      options={{ title: 'FEED',  tabBarIcon: ({ color }) => <FeedIcon color={color} /> }} />
      <Tab.Screen name="Mine"      component={MyRequestsScreen} options={{ title: 'MINE',  tabBarIcon: ({ color }) => <RequestsIcon color={color} /> }} />
      <Tab.Screen name="SafeZones" component={SafeZonesScreen} options={{ title: 'SAFE',  tabBarIcon: ({ color }) => <ShieldIcon color={color} /> }} />
      <Tab.Screen name="Profile"   component={ProfileScreen}   options={{ title: 'HERO',  tabBarIcon: ({ color }) => <ProfileIcon color={color} /> }} />
    </Tab.Navigator>
  );
}

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg0 } }}>
      <Stack.Screen name="Aadhaar"  component={AadhaarScreen}  />
      <Stack.Screen name="OTP"      component={OTPScreen}      />
      <Stack.Screen name="Phone"    component={PhoneScreen}    />
      <Stack.Screen name="PhoneOTP" component={PhoneOTPScreen} />
    </Stack.Navigator>
  );
}

function MainStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg0 } }}>
      <Stack.Screen name="Tabs"             component={MainTabs} />
      <Stack.Screen name="PingDetail"       component={PingDetailScreen} />
      <Stack.Screen name="CreatePing"       component={CreatePingScreen} />
      <Stack.Screen name="Chat"             component={ChatScreen} />
      <Stack.Screen name="QRGenerate"       component={QRGenerateScreen} />
      <Stack.Screen name="QRScan"           component={QRScanScreen} />
      <Stack.Screen name="HandshakeSuccess" component={HandshakeSuccessScreen} />
      <Stack.Screen name="Tingle" component={TingleScreen} options={{ presentation: 'transparentModal', animation: 'fade' }} />
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  const {
    isAuthenticated, authChecked, rehydrate,
    onboardingDone, onboardingChecked, checkOnboarding, completeOnboarding,
  } = useAuthStore();

  useEffect(() => {
    rehydrate();
    checkOnboarding();
  }, []);

  if (!onboardingChecked || !authChecked) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg0, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colors.crimson} />
      </View>
    );
  }

  if (!onboardingDone) {
    return (
      <NavigationContainer theme={darkTheme}>
        <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg0 } }}>
          <Stack.Screen name="Onboarding">
            {() => <OnboardingScreen onDone={completeOnboarding} />}
          </Stack.Screen>
        </Stack.Navigator>
      </NavigationContainer>
    );
  }

  return (
    <NavigationContainer theme={darkTheme}>
      {isAuthenticated ? <MainStack /> : <AuthStack />}
    </NavigationContainer>
  );
}

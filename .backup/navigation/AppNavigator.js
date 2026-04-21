import React, { useEffect } from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import useAuthStore from '../store/useAuthStore';
import { colors, fonts } from '../theme';
import { FeedIcon, MapPinIcon, RequestsIcon, ProfileIcon } from '../components/TabIcons';

// Auth screens
import AadhaarScreen  from '../screens/auth/AadhaarScreen';
import OTPScreen      from '../screens/auth/OTPScreen';
import PhoneScreen    from '../screens/auth/PhoneScreen';
import PhoneOTPScreen from '../screens/auth/PhoneOTPScreen';

// Onboarding
import OnboardingScreen from '../screens/onboarding/OnboardingScreen';

// Main screens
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
  colors: { ...DefaultTheme.colors, background: colors.bg, card: colors.bgCard, text: colors.textPrimary, border: colors.border },
};

const screenOptions = {
  headerStyle:      { backgroundColor: colors.bg },
  headerTintColor:  colors.textPrimary,
  headerTitleStyle: { fontFamily: fonts.bold, letterSpacing: 2, fontSize: 15 },
  headerShadowVisible: false,
};

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        ...screenOptions,
        tabBarStyle: {
          backgroundColor: colors.bg,
          borderTopColor: colors.border,
          height: 58,
        },
        tabBarActiveTintColor:   colors.textPrimary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontFamily: fonts.bold, fontSize: 10, letterSpacing: 2, marginBottom: 4 },
      }}
    >
      <Tab.Screen
        name="Feed"
        component={FeedScreen}
        options={{
          headerShown: false,
          title: 'FEED',
          tabBarIcon: ({ color, focused }) => <FeedIcon color={color} focused={focused} />,
          tabBarAccessibilityLabel: 'Feed — see nearby requests',
        }}
      />
      <Tab.Screen
        name="Mine"
        component={MyRequestsScreen}
        options={{
          headerShown: false,
          title: 'MINE',
          tabBarIcon: ({ color, focused }) => <RequestsIcon color={color} focused={focused} />,
          tabBarAccessibilityLabel: 'My requests',
        }}
      />
      <Tab.Screen
        name="Map"
        component={MapScreen}
        options={{
          headerShown: false,
          title: 'MAP',
          tabBarIcon: ({ color, focused }) => <MapPinIcon color={color} focused={focused} />,
          tabBarAccessibilityLabel: 'Map — see requests near you',
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          headerShown: false,
          title: 'PROFILE',
          tabBarIcon: ({ color, focused }) => <ProfileIcon color={color} focused={focused} />,
          tabBarAccessibilityLabel: 'Your profile and karma',
        }}
      />
    </Tab.Navigator>
  );
}

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ ...screenOptions, headerShown: false }}>
      <Stack.Screen name="Aadhaar"  component={AadhaarScreen}  />
      <Stack.Screen name="OTP"      component={OTPScreen}      options={{ headerShown: true, title: 'VERIFY OTP' }} />
      <Stack.Screen name="Phone"    component={PhoneScreen}    />
      <Stack.Screen name="PhoneOTP" component={PhoneOTPScreen} options={{ headerShown: true, title: 'VERIFY OTP' }} />
    </Stack.Navigator>
  );
}

function MainStack() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="Tabs"             component={MainTabs}              options={{ headerShown: false }} />
      <Stack.Screen name="PingDetail"       component={PingDetailScreen}      options={{ title: 'REQUEST' }} />
      <Stack.Screen name="CreatePing"       component={CreatePingScreen}      options={{ title: 'NEW REQUEST' }} />
      <Stack.Screen name="Chat"             component={ChatScreen}            options={{ title: 'SECURE CHANNEL' }} />
      <Stack.Screen name="QRGenerate"       component={QRGenerateScreen}      options={{ title: 'VERIFY HANDSHAKE' }} />
      <Stack.Screen name="QRScan"           component={QRScanScreen}          options={{ title: 'SCAN QR' }} />
      <Stack.Screen name="HandshakeSuccess" component={HandshakeSuccessScreen} options={{ headerShown: false }} />
      <Stack.Screen name="SafeZones"        component={SafeZonesScreen}       options={{ headerShown: false }} />
      <Stack.Screen
        name="Tingle"
        component={TingleScreen}
        options={{
          headerShown: false,
          presentation: 'transparentModal',
          animation: 'fade',
        }}
      />
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  const { isAuthenticated, onboardingDone, onboardingChecked, checkOnboarding, completeOnboarding } = useAuthStore();

  useEffect(() => { checkOnboarding(); }, []);

  // Wait until we've checked AsyncStorage before rendering anything
  if (!onboardingChecked) return null;

  if (!onboardingDone) {
    return (
      <NavigationContainer theme={darkTheme}>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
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

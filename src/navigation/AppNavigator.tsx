import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet, Platform, ActivityIndicator} from 'react-native';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import type {BottomTabBarProps} from '@react-navigation/bottom-tabs';
import Svg, {Path, Circle} from 'react-native-svg';

import {WelcomeScreen} from '../screens/WelcomeScreen';
import {SignInScreen} from '../screens/SignInScreen';
import {SignUpScreen} from '../screens/SignUpScreen';
import {GoalSetupScreen} from '../screens/GoalSetupScreen';
import {AppSelectionScreen} from '../screens/AppSelectionScreen';
import {PermissionsScreen} from '../screens/PermissionsScreen';
import {HomeScreen} from '../screens/HomeScreen';
import {ActivityScreen} from '../screens/ActivityScreen';
import {AddScreen} from '../screens/AddScreen';
import {SnoozeScreen} from '../screens/SnoozeScreen';
import {SettingsScreen} from '../screens/SettingsScreen';

import {useAppStore} from '../store/useAppStore';
import {Colors, Radius} from '../theme';
import type {RootStackParamList, MainTabParamList} from '../types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

// ── Tab icons ────────────────────────────────────────────────────────────────

function IconHome({color, size}: {color: string; size: number}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H5a1 1 0 01-1-1V9.5z"
        stroke={color}
        strokeWidth={1.8}
        fill="none"
        strokeLinejoin="round"
      />
      <Path
        d="M9 21V12h6v9"
        stroke={color}
        strokeWidth={1.8}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function IconActivity({color, size}: {color: string; size: number}) {
  // Running person silhouette
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx={14} cy={4} r={1.8} fill={color} />
      <Path
        d="M10 8.5l2.5-2 3 1.5-1 3.5 3 3-1.5 1.5-3-3-1.5 4-3-1 1.5-4-1-1z"
        fill={color}
        strokeLinejoin="round"
      />
      <Path
        d="M7 19l2-4"
        stroke={color}
        strokeWidth={1.6}
        strokeLinecap="round"
        fill="none"
      />
      <Path
        d="M14 19l1.5-3"
        stroke={color}
        strokeWidth={1.6}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}

function IconAdd({focused, size}: {focused: boolean; size: number}) {
  const bg = focused ? Colors.primary : Colors.primaryLight;
  const fg = focused ? '#fff' : Colors.primary;
  return (
    <View
      style={{
        width: size + 6,
        height: size + 6,
        borderRadius: (size + 6) / 2,
        backgroundColor: bg,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <Svg width={size - 4} height={size - 4} viewBox="0 0 24 24">
        <Path
          d="M12 5v14M5 12h14"
          stroke={fg}
          strokeWidth={2.4}
          strokeLinecap="round"
        />
      </Svg>
    </View>
  );
}

function IconSnooze({color, size}: {color: string; size: number}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx={12} cy={13} r={8} stroke={color} strokeWidth={1.8} fill="none" />
      <Path
        d="M12 9v4l3 2"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <Path
        d="M7.5 3.5l2 2M16.5 3.5l-2 2"
        stroke={color}
        strokeWidth={1.4}
        strokeLinecap="round"
      />
    </Svg>
  );
}

function IconSettings({color, size}: {color: string; size: number}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M4 6h16M4 12h16M4 18h16"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <Circle cx={8} cy={6} r={2} fill={color} />
      <Circle cx={16} cy={12} r={2} fill={color} />
      <Circle cx={10} cy={18} r={2} fill={color} />
    </Svg>
  );
}

// ── Custom top tab bar ───────────────────────────────────────────────────────

function TopTabBar({state, descriptors, navigation}: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.topBar,
        {paddingTop: insets.top + 4},
      ]}>
      {state.routes.map((route, index) => {
        const {options} = descriptors[route.key];
        const label = options.tabBarLabel ?? options.title ?? route.name;
        const isFocused = state.index === index;
        const color = isFocused ? Colors.primary : Colors.textMuted;
        const iconSize = 22;

        const icon = (() => {
          switch (route.name) {
            case 'Home':
              return <IconHome color={color} size={iconSize} />;
            case 'Activity':
              return <IconActivity color={color} size={iconSize} />;
            case 'Add':
              return <IconAdd focused={isFocused} size={iconSize} />;
            case 'Snooze':
              return <IconSnooze color={color} size={iconSize} />;
            case 'Settings':
              return <IconSettings color={color} size={iconSize} />;
            default:
              return null;
          }
        })();

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <TouchableOpacity
            key={route.key}
            onPress={onPress}
            activeOpacity={0.7}
            style={styles.tabItem}>
            {icon}
            {route.name !== 'Add' && (
              <Text
                style={[
                  styles.tabLabel,
                  {color, fontWeight: isFocused ? '700' : '500'},
                ]}>
                {typeof label === 'string' ? label : route.name}
              </Text>
            )}
            {isFocused && route.name !== 'Add' && (
              <View style={styles.activeDot} />
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

// ── Main tab navigator ───────────────────────────────────────────────────────

function MainTabNavigator() {
  return (
    <Tab.Navigator
      tabBar={props => <TopTabBar {...props} />}
      screenOptions={{headerShown: false}}>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Activity" component={ActivityScreen} />
      <Tab.Screen name="Add" component={AddScreen} />
      <Tab.Screen name="Snooze" component={SnoozeScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

// ── Root navigator ───────────────────────────────────────────────────────────

export function AppNavigator() {
  const setupComplete = useAppStore(s => s.setupComplete);
  const authHydrated = useAppStore(s => s.authHydrated);
  const session = useAppStore(s => s.session);
  const blockedApps = useAppStore(s => s.blockedApps);

  const onboardingInitialRoute =
    session && blockedApps.length > 0
      ? 'Permissions'
      : session
        ? 'GoalSetup'
        : 'Welcome';

  if (!authHydrated) {
    return (
      <View style={{flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.bg}}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{headerShown: false, animation: 'fade'}}
        initialRouteName={setupComplete ? 'MainTabs' : onboardingInitialRoute}>
        {!setupComplete ? (
          <>
            <Stack.Screen name="Welcome" component={WelcomeScreen} />
            <Stack.Screen name="SignIn" component={SignInScreen} />
            <Stack.Screen name="SignUp" component={SignUpScreen} />
            <Stack.Screen name="GoalSetup" component={GoalSetupScreen} />
            <Stack.Screen name="AppSelection" component={AppSelectionScreen} />
            <Stack.Screen name="Permissions" component={PermissionsScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="MainTabs" component={MainTabNavigator} />
            <Stack.Screen
              name="AppSelection"
              component={AppSelectionScreen}
              options={{presentation: 'modal', animation: 'slide_from_bottom'}}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// ── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingBottom: 8,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 3,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    gap: 3,
  },
  tabLabel: {
    fontSize: 10,
    letterSpacing: 0.2,
  },
  activeDot: {
    width: 4,
    height: 4,
    borderRadius: Radius.full,
    backgroundColor: Colors.primary,
  },
});

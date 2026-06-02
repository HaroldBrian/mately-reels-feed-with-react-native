import { Ionicons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import React, { useCallback } from "react";
import { ROUTES, RootTabParamList } from "../constants";
import HomeScreen from "../screens/HomeScreen";
import ProfileScreen from "../screens/ProfileScreen";
import ReelsScreen from "../screens/ReelsScreen";
import SettingsScreen from "../screens/SettingsScreen";
import { Colors, FontFamily, SIZES } from "../utils";

const Tab = createBottomTabNavigator<RootTabParamList>();

function HomeWithNav() {
  const navigation = useNavigation();
  const handleNavigateToReels = useCallback(() => {
    navigation.navigate(ROUTES.REELS as never);
  }, [navigation]);
  return <HomeScreen onNavigateToReels={handleNavigateToReels} />;
}

export default function BottomTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: Colors.surface,
          borderTopColor: Colors.border,
          borderTopWidth: 1,
          height: 60,
          paddingBottom: SIZES.sm,
        },
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textSecondary,
        tabBarLabelStyle: {
          fontFamily: FontFamily.semiBold,
          fontSize: SIZES.tag,
          textTransform: "capitalize",
          letterSpacing: 0.5,
        },
      }}
    >
      <Tab.Screen
        name={ROUTES.HOME}
        component={HomeWithNav}
        options={{
          tabBarLabel: "Accueil",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name={ROUTES.REELS}
        component={ReelsScreen}
        options={{
          tabBarLabel: "Reels",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="play-circle" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name={ROUTES.SETTINGS}
        component={SettingsScreen}
        options={{
          tabBarLabel: "Prefs",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="settings" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name={ROUTES.PROFILE}
        component={ProfileScreen}
        options={{
          tabBarLabel: "Profil",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

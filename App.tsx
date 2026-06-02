import { NavigationContainer } from "@react-navigation/native";
import { useFonts } from "expo-font";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { UserPreferencesProvider } from "./src/context/UserPreferencesContext";
import BottomTabNavigator from "./src/navigation/BottomTabNavigator";
import { Colors } from "./src/utils";

export default function App() {
  const [fontsLoaded] = useFonts({
    "Nunito-Black": require("./src/assets/fonts/Nunito/Nunito-Black.ttf"),
    "Nunito-ExtraBold": require("./src/assets/fonts/Nunito/Nunito-ExtraBold.ttf"),
    "Nunito-Bold": require("./src/assets/fonts/Nunito/Nunito-Bold.ttf"),
    "Nunito-SemiBold": require("./src/assets/fonts/Nunito/Nunito-SemiBold.ttf"),
    "Nunito-Medium": require("./src/assets/fonts/Nunito/Nunito-Medium.ttf"),
    "Nunito-Regular": require("./src/assets/fonts/Nunito/Nunito-Regular.ttf"),
    "Nunito-Light": require("./src/assets/fonts/Nunito/Nunito-Light.ttf"),
    "Nunito-Italic": require("./src/assets/fonts/Nunito/Nunito-Italic.ttf"),
  });

  // Splash screen minimal pendant le chargement des polices
  if (!fontsLoaded) {
    return (
      <View style={styles.splash}>
        <ActivityIndicator color={Colors.primary} size="large" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <UserPreferencesProvider>
        <NavigationContainer>
          <View style={styles.root}>
            <StatusBar style="light" />
            <BottomTabNavigator />
          </View>
        </NavigationContainer>
      </UserPreferencesProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  splash: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: "center",
    justifyContent: "center",
  },
});

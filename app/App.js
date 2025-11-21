import { useEffect, useRef } from "react";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Ionicons from "@expo/vector-icons/Ionicons";
import { enableScreens } from "react-native-screens";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { MonitoringScreen } from "./src/screens/MonitoringScreen.js";
import { ControlScreen } from "./src/screens/ControlScreen.js";
import { LoginScreen } from "./src/screens/LoginScreen.js";
import { ProfileScreen } from "./src/screens/ProfileScreen.js";
import { AuthProvider, useAuth } from "./src/contexts/AuthContext.js";
import { SplashScreen } from "./src/screens/SplashScreen.js";
import { useState } from "react";
import { PanResponder, View } from "react-native";
import { createNavigationContainerRef } from "@react-navigation/native";
import { assertConfig } from "./src/services/config.js";

const Tab = createBottomTabNavigator();

enableScreens(true);

export default function App() {
  useEffect(() => {
    assertConfig();
  }, []);

  const [showSplash, setShowSplash] = useState(true);

  const theme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      background: "#f8f9fb",
    },
  };

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <NavigationContainer theme={theme} ref={navigationRef}>
          <TabWrapper />
          {showSplash && <SplashScreen onFinish={() => setShowSplash(false)} />}
        </NavigationContainer>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

// navigation ref used by gesture handler to control navigation
const navigationRef = createNavigationContainerRef();

function GestureWrapper({ children, tabNames }) {
  const pan = useRef(null);

  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        // start responding only to horizontal swipes
        return Math.abs(gestureState.dx) > 10 && Math.abs(gestureState.dx) > Math.abs(gestureState.dy);
      },
      onPanResponderRelease: (_, gestureState) => {
        const dx = gestureState.dx;
        const absDx = Math.abs(dx);
        const threshold = 50; // minimum distance to count as swipe
        if (absDx < threshold) return;

        try {
          const nav = navigationRef.current;
          if (!nav) return;
          const current = nav.getCurrentRoute()?.name;
          const names = Array.isArray(tabNames) && tabNames.length ? tabNames : (() => {
            const state = nav.getRootState();
            const routes = state.routes[state.index].state?.routes ?? state.routes;
            return Array.isArray(routes) ? routes.map((r) => r.name) : [];
          })();
          const idx = names.indexOf(current);
          if (idx === -1) return;
          if (dx < 0 && idx < names.length - 1) {
            nav.navigate(names[idx + 1]);
          } else if (dx > 0 && idx > 0) {
            nav.navigate(names[idx - 1]);
          }
        } catch (e) {
          // ignore navigation errors
        }
      },
    })
  ).current;

  return (
    <View style={{ flex: 1 }} {...responder.panHandlers}>
      {children}
    </View>
  );
}

function TabWrapper() {
  const { user } = useAuth();
  const names = user ? ["Monitoring", "Control", "Profile"] : ["Monitoring", "Login"];

  return (
    <GestureWrapper tabNames={names}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: true,
          headerTitle: "IOTWatch",
          headerTitleAlign: "center",
          headerTintColor: "#1f2937",
          headerStyle: { backgroundColor: "#f8f9fb" },
          headerTitleStyle: { fontWeight: "600", fontSize: 18 },
          tabBarActiveTintColor: "#2563eb",
          tabBarInactiveTintColor: "#94a3b8",
          tabBarIcon: ({ color, size }) => {
            let iconName = "analytics";
            if (route.name === "Monitoring") iconName = "analytics";
            else if (route.name === "Control") iconName = "options";
            else if (route.name === "Login") iconName = "log-in";
            else if (route.name === "Profile") iconName = "person";
            return <Ionicons name={iconName} size={size} color={color} />;
          },
        })}
      >
        <Tab.Screen name="Monitoring" component={MonitoringScreen} />
        {user ? (
          <>
            <Tab.Screen name="Control" component={ControlScreen} />
            <Tab.Screen name="Profile" component={ProfileScreen} />
          </>
        ) : (
          <Tab.Screen name="Login" component={LoginScreen} />
        )}
      </Tab.Navigator>
    </GestureWrapper>
  );
}

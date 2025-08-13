import { StatusBar } from "expo-status-bar";
import "@/global.css";
import { GluestackUIProvider } from "@/components/ui/gluestack-ui-provider";
import { StyleSheet, Text, View } from "react-native";
import DummyNavigator from "./Navigators/MainNavigator";
import LoginProvider from "./Context/LoginProvider";
import { NavigationContainer } from "@react-navigation/native";

export default function App() {
  return (
    <LoginProvider>
      <NavigationContainer>
        <GluestackUIProvider mode="light">
          <DummyNavigator />
        </GluestackUIProvider>
      </NavigationContainer>
    </LoginProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
});

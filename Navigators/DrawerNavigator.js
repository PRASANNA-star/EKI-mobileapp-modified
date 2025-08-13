import { ImageBackground, StyleSheet, View, Button } from "react-native";
import React from "react";
import MenuScreen from "../Screens/MenuScreen";
import MRN from "../Screens/MRN";
import TruckIn from "../Screens/TruckIn";
import BulkPutaway from "../Screens/BulkPutAway";
import UnpackPutaway from "../Screens/UnpackPutaway";
import UnpackPicking from "../Screens/UnpackPicking";
import ReplenishmentPicking from "../Screens/ReplenishmentPicking";
import OverflowPutaway from "../Screens/OverflowPutaway";
import OverflowPicking from "../Screens/OverFlowPicking";
import TruckOut from "../Screens/TruckOut";
import ReplenishmentPutaway from "./../Screens/ReplenishmentPutaway";
import { createStackNavigator } from "@react-navigation/stack";
import { useLogin } from "../Context/LoginProvider";
// import { useLogin } from "../Context/LoginProvider";

const DrawerNavigator = () => {
  const Stack = createStackNavigator();
  const { setIsLoggedIn } = useLogin()
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Home"
        options={{
          headerTitle: "Home",
          headerStyle: {
            backgroundColor: "#fff",
          },
          headerTitleStyle: { alignSelf: "center" },
          headerRight: () => (
            <Button
              style={{
                marginRight: "2%",
              }}
              title="Logout"
              onPress={() => setIsLoggedIn(false)}
              color="#841584"
            />
          ),
        }}
        component={MenuScreen}
      />
      <Stack.Screen
        name="Truck In"
        options={{
          headerTitle: "Truck In",
          headerStyle: {
            backgroundColor: "#fff",
          },
          headerTitleStyle: { alignSelf: "center" },
          headerRight: () => (
            <Button
              style={{
                marginRight: "2%",
              }}
              title="Logout"
              onPress={() => setIsLoggedIn(false)}
              color="#841584"
            />
          ),
        }}
        component={TruckIn}
      />
      <Stack.Screen
        name="MRN"
        options={{
          headerTitle: "MRN",
          headerStyle: {
            backgroundColor: "#fff",
          },
          headerTitleStyle: { alignSelf: "center" },
          headerRight: () => (
            <Button
              style={{
                marginRight: "2%",
              }}
              title="Logout"
              onPress={() => setIsLoggedIn(false)}
              color="#841584"
            />
          ),
        }}
        component={MRN}
      />
      <Stack.Screen
        name="Bulk Putaway"
        options={{
          headerTitle: "Bulk Putaway",
          headerStyle: {
            backgroundColor: "#fff",
          },
          headerTitleStyle: { alignSelf: "center" },
          headerRight: () => (
            <Button
              style={{
                marginRight: "2%",
              }}
              title="Logout"
              onPress={() => setIsLoggedIn(false)}
              color="#841584"
            />
          ),
        }}
        component={BulkPutaway}
      />
      <Stack.Screen
        name="Unpack Putaway"
        options={{
          headerTitle: "Unpack Putaway",
          headerStyle: {
            backgroundColor: "#fff",
          },
          headerTitleStyle: { alignSelf: "center" },
          headerRight: () => (
            <Button
              style={{
                marginRight: "2%",
              }}
              title="Logout"
              onPress={() => setIsLoggedIn(false)}
              color="#841584"
            />
          ),
        }}
        component={UnpackPutaway}
      />
      <Stack.Screen
        name="Unpack Picking"
        options={{
          headerTitle: "Unpack Picking",
          headerStyle: {
            backgroundColor: "#fff",
          },
          headerTitleStyle: { alignSelf: "center" },
          headerRight: () => (
            <Button
              style={{
                marginRight: "2%",
              }}
              title="Logout"
              onPress={() => setIsLoggedIn(false)}
              color="#841584"
            />
          ),
        }}
        component={UnpackPicking}
      />
      <Stack.Screen
        name="Replenishment Picking"
        options={{
          headerTitle: "Replenishment Picking",
          headerStyle: {
            backgroundColor: "#fff",
          },
          headerTitleStyle: { alignSelf: "center" },
          headerRight: () => (
            <Button
              style={{
                marginRight: "2%",
              }}
              title="Logout"
              onPress={() => setIsLoggedIn(false)}
              color="#841584"
            />
          ),
        }}
        component={ReplenishmentPicking}
      />
      <Stack.Screen
        name="Replenishment Putaway"
        options={{
          headerTitle: "Replenishment Putaway",
          headerStyle: {
            backgroundColor: "#fff",
          },
          headerTitleStyle: { alignSelf: "center" },
          headerRight: () => (
            <Button
              style={{
                marginRight: "2%",
              }}
              title="Logout"
              onPress={() => setIsLoggedIn(false)}
              color="#841584"
            />
          ),
        }}
        component={ReplenishmentPutaway}
      />
      <Stack.Screen
        name="Overflow Putaway"
        options={{
          headerTitle: "Overflow Putaway",
          headerStyle: {
            backgroundColor: "#fff",
          },
          headerTitleStyle: { alignSelf: "center" },
          headerRight: () => (
            <Button
              style={{
                marginRight: "2%",
              }}
              title="Logout"
              onPress={() => setIsLoggedIn(false)}
              color="#841584"
            />
          ),
        }}
        component={OverflowPutaway}
      />
      <Stack.Screen
        name="Overflow Picking"
        options={{
          headerTitle: "Overflow Picking",
          headerStyle: {
            backgroundColor: "#fff",
          },
          headerTitleStyle: { alignSelf: "center" },
          headerRight: () => (
            <Button
              style={{
                marginRight: "2%",
              }}
              title="Logout"
              onPress={() => setIsLoggedIn(false)}
              color="#841584"
            />
          ),
        }}
        component={OverflowPicking}
      />
      <Stack.Screen
        name="Truck Out"
        options={{
          headerTitle: "Truck Out",
          headerStyle: {
            backgroundColor: "#fff",
          },
          headerTitleStyle: { alignSelf: "center" },
          headerRight: () => (
            <Button
              style={{
                marginRight: "2%",
              }}
              title="Logout"
              onPress={() => setIsLoggedIn(false)}
              color="#841584"
            />
          ),
        }}
        component={TruckOut}
      />
    </Stack.Navigator>
  );
};

export default DrawerNavigator;
const styles = StyleSheet.create({});

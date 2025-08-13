import React, { useEffect, useState } from "react";
import {
  ScrollView,
  View,
  StyleSheet,
  ImageBackground,
  StatusBar,
  Alert,
  Text,
  Image,
  TouchableOpacity,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Feather } from "@expo/vector-icons";
import CustomFlexBox from "../CustomFlexBox";

const MenuScreen = ({ navigation }) => {
  const [username, setUsername] = useState("");
  const [etncode, setEtnCode] = useState("");
  const [truckin, setTruckIn] = useState("");
  const [truckout, setTruckOut] = useState("");
  const [bulkputaway, setBulkPutaway] = useState("");
  const [replanishmentPutaway, setReplanishmentPutaway] = useState("");
  const [replanishmentPicking, setReplanishmentPicking] = useState("");
  const [overflowPutway, setOverflowPutaway] = useState("");
  const [overflowPicking, setOverflowPicking] = useState("");
  const [MRNAcknowledgement, setMRNAcknowledgement] = useState("");
  const [unpackPutaway, setUnpackPutaway] = useState("");
  const [unpackPicking, setUnpackPicking] = useState("");

  useEffect(() => {
    // setUsername("Y");
    // setEtnCode("Y");
    // setTruckIn("Y");
    // setTruckOut("Y");
    // setBulkPutaway("Y");
    // setReplanishmentPutaway("Y");
    // setReplanishmentPicking("Y");
    // setOverflowPutaway("Y");
    // setOverflowPicking("Y");
    // setMRNAcknowledgement("Y");
    // setUnpackPutaway("Y");
    // setUnpackPicking("Y");
    (async () => {
      try {
        const value = await AsyncStorage.getItem("@loginDetails");
        if (value !== null) {
          const x = JSON.parse(value);
          setUsername(x.USER_ID);
          setEtnCode(x.EIN_CODE);
          setTruckIn(x.TRUCK_IN);
          setTruckOut(x.TRUCK_OUT);
          setBulkPutaway(x.BULK_PUTAWAY);
          setReplanishmentPutaway(x.REPLANISHMENT_PUTAWAY);
          setReplanishmentPicking(x.REPLANISHMENT_PICKING);
          setOverflowPutaway(x.OVERFLOW_PUTAWAY);
          setOverflowPicking(x.OVERFLOW_PICKING);
          setMRNAcknowledgement(x.MRN_ACKNOWLEDGEMENT);
          setUnpackPutaway(x.UNPACK_PUTAWAY);
          setUnpackPicking(x.UNPACK_PICKING);
        }
      } catch (e) {
        console.log("Error", e);
      }
    })();
  }, []);

  const checkAccessAndNavigate = (flag, route) => {
    if (flag === "Y") {
      navigation.navigate(route);
    } else {
      Alert.alert("Unauthorized User", "You're not authorized for this Menu");
    }
  };

  const menuData = [
    {
      label: "Truck In",
      icon: <Feather name="truck" size={36} color="#fff" />,
      check: truckin,
      route: "Truck In",
    },
    {
      label: "Truck Out",
      icon: (
        <Feather
          name="truck"
          size={36}
          color="#fff"
          style={{ transform: [{ scaleX: -1 }] }}
        />
      ),
      check: truckout,
      route: "Truck Out",
    },
    {
      label: "Bulk\nPutaway",
      icon: (
        <Image
          source={{ uri: "https://i.postimg.cc/7hfzVKSk/warehouse.png" }}
          style={styles.iconImage}
        />
      ),
      check: bulkputaway,
      route: "Bulk Putaway",
    },
    {
      label: "Unpack\nPutaway",
      icon: (
        <Image
          source={{ uri: "https://i.postimg.cc/g2Kj9DjF/unpack-putaway.png" }}
          style={styles.iconImage}
        />
      ),
      check: unpackPutaway,
      route: "Unpack Putaway",
    },
    {
      label: "Unpack\nPicking",
      icon: (
        <Image
          source={{ uri: "https://i.postimg.cc/NfnwZycN/unpack-pick.png" }}
          style={styles.iconImage}
        />
      ),
      check: unpackPicking,
      route: "Unpack Picking",
    },
    {
      label: "Replenishment\nPicking",
      icon: (
        <Image
          source={{ uri: "https://i.postimg.cc/mgNyt5SK/rep.png" }}
          style={styles.iconImage}
        />
      ),
      check: replanishmentPicking,
      route: "Replenishment Picking",
    },
    {
      label: "Replenishment\nPutaway",
      icon: (
        <Image
          source={{ uri: "https://i.postimg.cc/mgNyt5SK/rep.png" }}
          style={styles.iconImage}
        />
      ),
      check: replanishmentPutaway,
      route: "Replenishment Putaway",
    },
    {
      label: "Overflow\nPutaway",
      icon: (
        <Image
          source={{ uri: "https://i.postimg.cc/HkJTLwzD/over-putaway.png" }}
          style={styles.iconImage}
        />
      ),
      check: overflowPutway,
      route: "Overflow Putaway",
    },
    {
      label: "Overflow\nPicking",
      icon: (
        <Image
          source={{ uri: "https://i.postimg.cc/g20nHLKN/over-picking.png" }}
          style={styles.iconImage}
        />
      ),
      check: overflowPicking,
      route: "Overflow Picking",
    },
    {
      label: "MRN\nAcknowledgement",
      icon: (
        <Image
          source={{ uri: "https://i.postimg.cc/GpHTdT8H/mrn-ack.png" }}
          style={styles.iconImage}
        />
      ),
      check: MRNAcknowledgement,
      route: "MRN",
    },
  ];

  return (
    <ScrollView style={{ flex: 1 }}>
      <ImageBackground
        source={require("../assets/bg-all.png")}
        resizeMode="cover"
        style={styles.bgImage}
      >
        <StatusBar backgroundColor="#004BBE" />
        {/* {menuData.map((item, index) => (
            <Button
              key={index}
              onPress={() => checkAccessAndNavigate(item.check, item.route)}
              style={styles.menuButton}
              contentStyle={styles.buttonContent}
              mode="contained"
              buttonColor="#004BBE"
            >
              <View style={styles.iconWrapper}>{item.icon}</View>
              <Text style={styles.buttonLabel}>{item.label}</Text>
            </Button>
          ))} */}

        <CustomFlexBox
          childs={[
            <TouchableOpacity
              onPress={() => checkAccessAndNavigate(menuData[0].check, menuData[0].route)}
              style={styles.menuItemStyle}
            >
              <View style={styles.iconWrapper}>{menuData[0].icon}</View>
              <Text style={styles.buttonLabel}>{menuData[0].label}</Text>
            </TouchableOpacity>,
            <TouchableOpacity
              onPress={() => checkAccessAndNavigate(menuData[1].check, menuData[1].route)}
              style={styles.menuItemStyle}
            >
              <View style={styles.iconWrapper}>{menuData[1].icon}</View>
              <Text style={styles.buttonLabel}>{menuData[1].label}</Text>
            </TouchableOpacity>,
            <TouchableOpacity
           onPress={() => checkAccessAndNavigate(menuData[2].check, menuData[2].route)}
              style={styles.menuItemStyle}
            >
              <View style={styles.iconWrapper}>{menuData[2].icon}</View>
              <Text style={styles.buttonLabel}>{menuData[2].label}</Text>
            </TouchableOpacity>,
          ]}
        />
        <CustomFlexBox
          childs={[
            <TouchableOpacity
           onPress={() => checkAccessAndNavigate(menuData[3].check, menuData[3].route)}
              style={styles.menuItemStyle}
            >
              <View style={styles.iconWrapper}>{menuData[3].icon}</View>
              <Text style={styles.buttonLabel}>{menuData[3].label}</Text>
            </TouchableOpacity>,
            <TouchableOpacity
            onPress={() => checkAccessAndNavigate(menuData[4].check, menuData[4].route)}
              style={styles.menuItemStyle}
            >
              <View style={styles.iconWrapper}>{menuData[4].icon}</View>
              <Text style={styles.buttonLabel}>{menuData[4].label}</Text>
            </TouchableOpacity>,
            <TouchableOpacity
         onPress={() => checkAccessAndNavigate(menuData[5].check, menuData[5].route)}
              style={styles.menuItemStyle}
            >
              <View style={styles.iconWrapper}>{menuData[5].icon}</View>
              <Text style={styles.buttonLabel}>{menuData[5].label}</Text>
            </TouchableOpacity>,
          ]}
        />
        <CustomFlexBox
          childs={[
            <TouchableOpacity
  onPress={() => checkAccessAndNavigate(menuData[6].check, menuData[6].route)}
              style={styles.menuItemStyle}
            >
              <View style={styles.iconWrapper}>{menuData[6].icon}</View>
              <Text style={styles.buttonLabel}>{menuData[6].label}</Text>
            </TouchableOpacity>,
            <TouchableOpacity
            onPress={() => checkAccessAndNavigate(menuData[7].check, menuData[7].route)}
              style={styles.menuItemStyle}
            >
              <View style={styles.iconWrapper}>{menuData[7].icon}</View>
              <Text style={styles.buttonLabel}>{menuData[7].label}</Text>
            </TouchableOpacity>,
            <TouchableOpacity
            onPress={() => checkAccessAndNavigate(menuData[8].check, menuData[8].route)}
              style={styles.menuItemStyle}
            >
              <View style={styles.iconWrapper}>{menuData[8].icon}</View>
              <Text style={styles.buttonLabel}>{menuData[8].label}</Text>
            </TouchableOpacity>,
          ]}
        />

        <CustomFlexBox
          childs={[
            <TouchableOpacity
                      onPress={() => checkAccessAndNavigate(menuData[9].check, menuData[9].route)}
              style={{
                backgroundColor: "#004BBE",
                padding: 10,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                width: "98%",
              }}
            >
              <View style={styles.iconWrapper}>{menuData[9].icon}</View>
              <Text style={styles.buttonLabel}>{menuData[9].label}</Text>
            </TouchableOpacity>,
          ]}
        />
      </ImageBackground>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  bgImage: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
  },
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: 10,
    justifyContent: "center",
  },
  menuButton: {
    width: "30%",
    margin: 5,
    paddingVertical: 10,
    justifyContent: "center",
  },
  buttonContent: {
    flexDirection: "column",
    alignItems: "center",
  },
  iconWrapper: {
    marginBottom: 6,
  },
  iconImage: {
    width: 36,
    height: 36,
    resizeMode: "contain",
  },
  buttonLabel: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
  },
  menuItemStyle: {
    backgroundColor: "#004BBE",
    padding: 10,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    width: "30%",
  },
});

export default MenuScreen;

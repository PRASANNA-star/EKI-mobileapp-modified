import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  StatusBar,
  Dimensions,
} from "react-native";
import React, { useRef } from "react";
// import {
//   Box,
//   Button,
//   Center,
//   FormControl,
//   Heading,
//   HStack,
//   Input,
//   Pressable,
//   VStack,
//   Select,
//   useToast,
//   Modal,
// } from "native-base";

import { Image } from "react-native";
import { ImageBackground } from "react-native";
// import { Icon } from "react-native-eva-icons";

import axios from "axios";
import { Alert } from "react-native";
//import UrlJson from "../Credentials/Front-End.json";
import { ScrollView } from "react-native";
import * as ScreenOrientation from "expo-screen-orientation";
import IP_CONFIG from "../IP_Config.json";
import { Center } from "@/components/ui/center";
import { VStack } from "@/components/ui/vstack";
import {
  FormControl,
  FormControlLabel,
  FormControlLabelText,
} from "@/components/ui/form-control";
import { Input, InputField } from "@/components/ui/input";
import { HStack } from "@/components/ui/hstack";
import { Button, ButtonText } from "@/components/ui/button";
import { Modal, ModalBody, ModalContent } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";

const TruckOut = ({ navigation }) => {
  const [barcodeData, SetBarcodeData] = React.useState("");
  const [uom, setUom] = React.useState("");
  const [focusInput, setfocusInput] = React.useState(false);
  const [vehicleAllotmentBarcode, setVehicleAllotmentBarcode] =
    React.useState("");
  const [noOfPerson, setNoOfPerson] = React.useState("");
  const [remarks, setRemarks] = React.useState("");
  const [noOfPersonExit, setNoOfPersonExit] = React.useState("");
  const [remarksExit, setRemarksExit] = React.useState("");
  const [uniqueNo, setUniqueNo] = React.useState("");
  const vehicleAllotmentBarcodeRef = React.useRef();
  const personExitRef = React.useRef();
  const toast = useToast();
  const [orientation, setOrientation] = React.useState(null);
  const [SupplierInvNo, setSupplierInvNo] = React.useState("");
  const [SupplierInvDate, setSupplierInvDate] = React.useState("");
  const [newTime, setNewTime] = React.useState("");
  const [time, setTime] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    vehicleAllotmentBarcodeRef.current.focus();
    async function getOrientation() {
      const currentOrientation = await ScreenOrientation.getOrientationAsync();
      setOrientation(currentOrientation);
    }
    async function lockScreenOrientation() {
      await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.ALL);
    }
    getOrientation();
    lockScreenOrientation();
    return () => {
      // Don't forget to unlock the orientation when the component unmounts
      ScreenOrientation.unlockAsync();
    };
  }, []);

  //React.useEffect(() => {

  // },[])

  const windowWidth = Dimensions.get("window").width;
  const windowHeight = Dimensions.get("window").height;

  const allotmentBarcodeFunc = (value) => {
    if (value.split("$").length !== 6) {
      Alert.alert("Error", "Invalid Vehicle Allotment Barcode");
      setVehicleAllotmentBarcode("");
      vehicleAllotmentBarcodeRef.current.focus();
      return;
    }

    axios
      .get(`${IP_CONFIG.local}/api/trcukOutUniqueNo/${value.split("$")[0]}`)
      .then((res) => {
        if (res.data.alottmentNo === false) {
          toast.show({ title: "Truck In Okay" });

          axios
            .get(
              `${IP_CONFIG.local}/api/trcukOutUniqueNoCheck/${
                value.split("$")[0]
              }`
            )
            .then((res) => {
              if (res.data.alottmentNoOne === false) {
                toast.show({ title: "Truck In New" });
                setNoOfPerson(res.data.data[0].noOfPersons);
                setRemarks(res.data.data[0].remarks);
                setUniqueNo(value.split("$")[0]);
                personExitRef.current.focus();
              } else if (
                res.data.alottmentNoOne === true &&
                res.data.Status === true
              ) {
                Alert.alert("Error", "Vehicle Allotment Tag Already Scanned");
                setNoOfPerson("");
                setRemarks("");
                setVehicleAllotmentBarcode("");
                vehicleAllotmentBarcodeRef.current.focus();
              }
            })
            .catch((err) => {
              console.log("Error in TruckOut:", err);
            });
        } else if (res.data.alottmentNo === true) {
          Alert.alert(
            "Error",
            "Vehicle Allotment Tag Not Scanned At Receiving"
          );
          setNoOfPerson("");
          setRemarks("");
          setVehicleAllotmentBarcode("");
          vehicleAllotmentBarcodeRef.current.focus();
        }
      })
      .catch((err) => {
        console.log("Error in TruckOut:", err);
      });
  };

  const saveData = () => {
    if (!noOfPersonExit.trim()) {
      Alert.alert("Required", "Please Enter No Of Person");
    } else if (!remarksExit.trim()) {
      Alert.alert("Required", "Please Enter Remarks Required");
    } else {
      setLoading(true);
      axios
        .get(
          `${IP_CONFIG.local}/api/TruckOutGet/${
            vehicleAllotmentBarcode.split("$")[0]
          }`
        )
        .then((res) => {
          var currentDate = new Date();
          var options = {
            year: "numeric",
            month: "short",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: true,
            hourCycle: "h23", // Use 24-hour format to get hour without leading zero
            timeZone: "Asia/Kolkata", // Setting time zone to India
          };
          var formattedDate = currentDate
            .toLocaleString("en-IN", options)
            .replace(/,/g, "-")
            .replace(/(\d{4})-/, "$1 ")
            .replace(/\b([ap]m)\b/g, function (match) {
              return match.toUpperCase();
            })
            .replace(/\b(\d)\b/g, "0$1");
          console.log(formattedDate);

          console.log("Response :", res.data);
          const newData = res.data.map((x, i) => {
            return {
              MRN_NO: x.MRN_NO,
              MRN_DATE: x.MRN_DATE,
              TRUCK_REG_NO: x.TRUCK_REG_NO,
              SUPPLIER_INVOICE_NO: x.SUPPLIER_INVOICE_NO,
              SUPPLIER_INVOICE_DATE: x.SUPPLIER_INVOICE_DATE,
              ENTRY_TRUCK_DATE_TIME: x.ENTRY_TRUCK_DATE_TIME,
              ENTRY_NO_OF_PERSONS: x.ENTRY_NO_OF_PERSONS,
              ENTRY_REMARKS: x.ENTRY_REMARKS,
              EXIT_TRUCK_DATE_TIME: formattedDate,
              EXIT_NO_OF_PERSONS: noOfPersonExit,
              EXIT_REMARKS: remarksExit,
              STATUS: "TRUCK EXIT",
              ORG_ID: "181",
              ALLOT_NUMBER: vehicleAllotmentBarcode.split("$")[0],
            };
          });
          const uniqueMrn = res.data.map((x, i) => {
            return {
              MRN_NO: x.MRN_NO,
            };
          });
          axios
            .post(`${IP_CONFIG.local}/api/TruckOutMrnValid`, {
              data: newData,
            })
            .then((res) => {
              console.log("Response of push :", res.data);
              if (res.data.ack_status == true) {
                axios
                  .post(`${IP_CONFIG.local}/api/truckOutUpdate`, {
                    data: newData,
                  })
                  .then((res) => {
                    console.log("Response of push :", res.data);
                    // toast.show({
                    //   title: "Data Saved Successfully",
                    // });
                    Alert.alert("Success", "Data Saved Successfully");
                    setLoading(false);
                    reload();
                  })
                  .catch((err) => {
                    console.log("Error", err);
                  });
                //Alert.alert("OK","ok")
              } else if (res.data.ack_status == false) {
                setLoading(false);
                console.log("Data    :", res.data.data);
                Alert.alert(
                  "Error",
                  `MRN ${res.data.data.map(
                    (x, i) => x.MRN_NO
                  )} \nare pending for acknowledgement. kindly acknowledge at receiving dock.`
                );
                reload();
              }
            })
            .catch((err) => {
              console.log("Error", err);
            });
        })
        .catch((err) => {
          console.log("Error :", err);
        });
    }
  };

  const reload = () => {
    setNoOfPerson("");
    setRemarks("");
    setVehicleAllotmentBarcode("");
    setNoOfPersonExit("");
    setRemarksExit("");
    setUniqueNo("");
    vehicleAllotmentBarcodeRef.current.focus();
  };

  function displayDateTime() {
    var currentDate = new Date();
    var options = {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    };
    var formattedDateTime = currentDate
      .toLocaleString("en-IN", options)
      .replace(/,/g, "-")
      .replace(/\b(\d)\b/g, "0$1")
      .replace(/\b([ap]m)\b/g, function (match) {
        return match.toUpperCase();
      });
    setTime(formattedDateTime);
  }

  React.useEffect(() => {
    const interval = setInterval(displayDateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <ScrollView style={{ flex: 1 }}>
      <StatusBar backgroundColor="#004BBE" />
      <ImageBackground
        source={require("../assets/bg-all.png")}
        resizeMode="cover"
        style={{
          width: "100%",
          height: windowHeight,
        }}
      >
        <Center
          style={{
            width: "100%",
            height: "100%",
          }}
        >
          <VStack
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              paddingTop: "5%",
            }}
            space="4xl"
          >
            <Text
              style={{
                color: "#000",
                fontWeight: "900",
                width: "90%",
              }}
            >
              Date : {String(time)}
            </Text>

            <FormControl width="90%">
              <FormControlLabel>
                <FormControlLabelText>
                  Vehicle Allotment Barcode
                </FormControlLabelText>
              </FormControlLabel>
              <Input width="100%" variant="underlined">
                <InputField
                  placeholderTextColor="#000"
                  placeholder="Scan Vehicle Allotment Barcode"
                  backgroundColor="#fff"
                  value={vehicleAllotmentBarcode}
                  onChangeText={(e) => {
                    setVehicleAllotmentBarcode(e);
                  }}
                  ref={vehicleAllotmentBarcodeRef}
                  onBlur={() => allotmentBarcodeFunc(vehicleAllotmentBarcode)}
                  autoFocus
                />
              </Input>
            </FormControl>
            {/* here is code for two inputs in row */}
            <HStack width="90%" space="2xl">
              <FormControl width="40%">
                <FormControlLabel>
                  <FormControlLabelText>No Of Person:</FormControlLabelText>
                </FormControlLabel>
                {noOfPerson}
              </FormControl>
              <FormControl width="45%">
                <FormControlLabel>
                  <FormControlLabelText>Remarks:</FormControlLabelText>
                </FormControlLabel>
                {remarks}
              </FormControl>
            </HStack>

            <HStack width="90%" space="4xl">
              <FormControl width="40%">
                <FormControlLabel>
                  <FormControlLabelText>No Of Person Exit</FormControlLabelText>
                </FormControlLabel>
                <Input width="100%" variant="underlined">
                  <InputField
                    placeholderTextColor="#000"
                    backgroundColor="#fff"
                    value={noOfPersonExit}
                    ref={personExitRef}
                    onChangeText={(e) => setNoOfPersonExit(e)}
                    keyboardType="numeric"
                    placeholder="Enter No Of Person Exit"
                  />
                </Input>
              </FormControl>
              <FormControl width="45%">
                <FormControlLabel>
                  <FormControlLabelText>Remarks Exit</FormControlLabelText>
                </FormControlLabel>
                <Input width="100%" variant="underlined">
                  <InputField
                    placeholderTextColor="#000"
                    backgroundColor="#fff"
                    value={remarksExit}
                    onChangeText={(e) => setRemarksExit(e)}
                    placeholder="Enter Exit Remarks"
                  />
                </Input>
              </FormControl>
            </HStack>
            <Text
              style={{
                color: "#000",
                fontWeight: "900",
                width: "90%",
              }}
            >
              Vehicle Allotment No : {uniqueNo}
            </Text>
            <View
              style={{
                width: "100%",
                display: "flex",
                flexDirection: "row",
                justifyContent: "space-around",
              }}
            >
              <Button
                paddingTop={3}
                paddingBottom={3}
                paddingLeft={5}
                paddingRight={5}
                borderRadius={0}
                backgroundColor="red.600"
                onPress={reload}
                size="lg"
              >
                <ButtonText>Reset</ButtonText>
              </Button>
              <Button
                paddingTop={3}
                paddingBottom={3}
                paddingLeft={5}
                paddingRight={5}
                borderRadius={0}
                backgroundColor="green.500"
                onPress={saveData}
                size="lg"
              >
                <ButtonText>Save</ButtonText>
              </Button>
              {/* <Button
                paddingTop={3}
                paddingBottom={3}
                paddingLeft={5}
                paddingRight={5}
                borderRadius={0}
                backgroundColor="black"
                onPress={() =>  navigation.navigate("Home")}
                size="lg"
              >
                Back
              </Button> */}
            </View>
          </VStack>
          <Modal isOpen={loading}>
            <ModalContent width="100%">
              <ModalBody>
                <Center>
                  <Image
                    source={{
                      uri: "https://i.postimg.cc/TY8j5H8P/1.gif",
                    }}
                    alt="Alternate Text"
                    w={36}
                    h={36}
                  />
                  <Text
                    style={{
                      textAlign: "center",
                    }}
                  >
                    Please Wait Data is Saving....
                  </Text>
                </Center>
              </ModalBody>
            </ModalContent>
          </Modal>
        </Center>
      </ImageBackground>
    </ScrollView>
  );
};

export default TruckOut;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  title: {
    fontSize: 20,
    fontWeight: "bold",
  },

  separator: {
    marginVertical: 30,
    height: 1,
    width: "80%",
  },
});

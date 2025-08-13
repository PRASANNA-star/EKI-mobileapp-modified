import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  StatusBar,
  Dimensions,
  Keyboard,
} from "react-native";
import React from "react";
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
//import { Icon } from "react-native-eva-icons";

import axios from "axios";
import { Alert } from "react-native";
//import UrlJson from "../Credentials/Front-End.json";
import { ScrollView } from "react-native";
import * as ScreenOrientation from "expo-screen-orientation";
import IP_CONFIG from "../IP_Config.json";
import { useToast } from "@/components/ui/toast";
import { Center } from "@/components/ui/center";
import { VStack } from "@/components/ui/vstack";
import {
  FormControl,
  FormControlLabel,
  FormControlLabelText,
} from "@/components/ui/form-control";
import { HStack } from "@/components/ui/hstack";
import { Input, InputField } from "@/components/ui/input";
import { Button, ButtonText } from "@/components/ui/button";
import { Modal, ModalBody, ModalContent } from "@/components/ui/modal";

const TruckIn = ({ navigation }) => {
  const [barcodeData, SetBarcodeData] = React.useState("");
  const [uom, setUom] = React.useState("");
  const [focusInput, setfocusInput] = React.useState(false);
  const [vehicleAllotmentBarcode, setVehicleAllotmentBarcode] =
    React.useState("");
  const [noOfPerson, setNoOfPerson] = React.useState("");
  const [remarks, setRemarks] = React.useState("");
  const [uniqueNo, setUniqueNo] = React.useState("");
  const vehicleAllotmentBarcodeRef = React.useRef();
  const noOfPersonRef = React.useRef();
  const toast = useToast();
  const [orientation, setOrientation] = React.useState(null);
  const [time, setTime] = React.useState("");
  const [SupplierInvDate, setSupplierInvDate] = React.useState("");
  const [org_id, setOrg_id] = React.useState("");
  const [btnDisable, setBtnDisable] = React.useState(true);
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

  const windowWidth = Dimensions.get("window").width;
  const windowHeight = Dimensions.get("window").height;

  const allotmentBarcodeFunc = (value) => {
    if (value.split("$").length !== 6) {
      Alert.alert("Error", "Invalid Vehicle Allotment Barcode");
      setVehicleAllotmentBarcode("");
      vehicleAllotmentBarcodeRef.current.focus();
      return;
    } else {
      console.log("AllotmentBarcode :", vehicleAllotmentBarcode);
      axios
        .get(`${IP_CONFIG.local}/api/OrgID/${value.split("$")[0].slice(0, 3)}`)
        .then((res) => {
          console.log("Res of Org", res.data);
          setOrg_id(res.data.org_id);
        })
        .catch((err) => {
          console.log("Err", err);
        });
      axios
        .get(
          `${IP_CONFIG.local}/api/trcukInUniqueNoCheck/${value.split("$")[0]}`
        )
        .then((res) => {
          console.log("Response", res.data);
          if (res.data.alottmentNoOne == false) {
            toast.show({
              title: "Vehicle Allotment Number Valid",
            });
            axios
              .get(
                `${IP_CONFIG.local}/api/trcukInUniqueNoCheckValidationTwo/${
                  value.split("$")[0]
                }`
              )
              .then((res) => {
                // console.log("Response needed true", res.data);
                if (res.data.alottmentNoTwo == true) {
                  setUniqueNo(value.split("$")[0]);
                  toast.show({
                    title: "Vehicle Allotment Tag Available",
                  });
                  noOfPersonRef.current.focus();
                  setBtnDisable(false);
                  console.log(
                    "Org :",
                    vehicleAllotmentBarcode.split("$")[0].slice(0, 3)
                  );
                } else if (res.data.alottmentNoTwo == false) {
                  Alert.alert("Error", "Vehicle Allotment Tag not Generated");
                  setNoOfPerson("");
                  setRemarks("");
                  setVehicleAllotmentBarcode("");
                  vehicleAllotmentBarcodeRef.current.focus();
                }
              })
              .catch((err) => {
                console.log("Error in TruckIn :", err);
              });
          } else if (res.data.alottmentNoOne == true) {
            console.log(
              "Org :",
              vehicleAllotmentBarcode.split("$")[0].slice(0, 3)
            );
            Alert.alert("Error", "Vehicle Allotment Tag Already Scanned");
            setNoOfPerson("");
            setRemarks("");
            setVehicleAllotmentBarcode("");
            vehicleAllotmentBarcodeRef.current.focus();
          }
        })
        .catch((err) => {
          console.log("Error in TruckIn :", err);
        });
    }
  };

  const saveData = () => {
    if (noOfPerson == "") {
      Alert.alert("Required", "Please Enter No Of Person");
    } else if (remarks == "") {
      Alert.alert("Required", "Please Enter Remarks");
    } else {
      setBtnDisable(true);
      setLoading(true);
      axios
        .get(
          `${IP_CONFIG.local}/api/truckCommonInsertget/${
            vehicleAllotmentBarcode.split("$")[0]
          }`
        )
        .then((res) => {
          console.log("Response :", res.data);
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

          var apiDate = new Date("2023-09-24T18:30:00.000Z");
          var options2 = {
            year: "numeric",
            month: "short",
            day: "2-digit",
          };
          var newformattedDate = apiDate.toLocaleString("en-US", options2);
          console.log(newformattedDate);

          function newD(d) {
            var monthNames = [
              "Jan",
              "Feb",
              "Mar",
              "Apr",
              "May",
              "Jun",
              "Jul",
              "Aug",
              "Sep",
              "Oct",
              "Nov",
              "Dec",
            ];
            var apiDate = new Date(d);
            var day = apiDate.getDate();
            var monthIndex = apiDate.getMonth();
            var year = apiDate.getFullYear();
            var newformattedDate2 =
              day + "-" + monthNames[monthIndex] + "-" + year;
            console.log("--", newformattedDate2);
            return newformattedDate2;
          }

          const newData = res.data.map((x, i) => {
            console.log(
              "nn",
              new Date(x.MRN_DATE).toLocaleString("en-US", options2)
            );
            return {
              MRN_NO: x.MRN_NO,
              MRN_DATE: newD(x.MRN_DATE),
              TRUCK_REG_NO: x.TRUCK_REG_NO,
              SUPPLIER_INVOICE_NO: x.SUPPLIER_INVOICE_NUM,
              SUPPLIER_INVOICE_DATE: x.SUPPLIER_INVOICE_DATE,
              ENTRY_TRUCK_DATE_TIME: formattedDate,
              ENTRY_NO_OF_PERSONS: noOfPerson,
              ENTRY_REMARKS: remarks,
              EXIT_TRUCK_DATE_TIME: "",
              EXIT_NO_OF_PERSONS: "",
              EXIT_REMARKS: "",
              STATUS: "TRUCK ENTERED",
              ORG_ID: org_id,
              ALLOT_NUMBER: vehicleAllotmentBarcode.split("$")[0],
            };
          });
          axios
            .post(`${IP_CONFIG.local}/api/dataInsertTruck`, {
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

  // Update the display every second
  setInterval(displayDateTime, 1000);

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
            space={3}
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

            <FormControl
              width="90%"
              style={{
                marginBottom: "5%",
              }}
            >
              <FormControlLabel>
                <FormControlLabelText>
                  Vehicle Allotment Barcode
                </FormControlLabelText>
              </FormControlLabel>
              <Input width="100%" variant="underlined">
                <InputField
                  placeholder="Scan Vehicle Allotment Barcode"
                  placeholderTextColor="#000"
                  backgroundColor="#fff"
                  value={vehicleAllotmentBarcode}
                  onChangeText={(e) => {
                    setVehicleAllotmentBarcode(e);
                    if (e.split("$").length === 6) {
                      debounceAllotmentBarcodeValidation(e);
                    }
                  }}
                  onSubmitEditing={() => {
                    if (vehicleAllotmentBarcode.split("$").length === 6) {
                      debounceAllotmentBarcodeValidation(
                        vehicleAllotmentBarcode
                      );
                    }
                  }}
                  ref={vehicleAllotmentBarcodeRef}
                  autoFocus
                />
              </Input>
            </FormControl>
            {/* here is code for two inputs in row */}
            <HStack
              width="90%"
              space="4xl"
              style={{
                marginBottom: "5%",
              }}
            >
              <FormControl width="40%">
                <FormControlLabel>
                  <FormControlLabelText>No Of Person</FormControlLabelText>
                </FormControlLabel>
                <Input width="100%" variant="underlined">
                  <InputField
                    placeholderTextColor="#000"
                    backgroundColor="#fff"
                    value={noOfPerson}
                    ref={noOfPersonRef}
                    onChangeText={(e) => setNoOfPerson(e)}
                    keyboardType="numeric"
                    placeholder="Enter No Of Person"
                  />
                </Input>
              </FormControl>
              <FormControl width="45%">
                <FormControlLabel>
                  <FormControlLabelText>Remarks</FormControlLabelText>
                </FormControlLabel>
                <Input width="100%" variant="underlined">
                  <InputField
                    placeholderTextColor="#000"
                    backgroundColor="#fff"
                    value={remarks}
                    onChangeText={(e) => setRemarks(e)}
                    placeholder="Enter Remarks"
                  />
                </Input>
              </FormControl>
            </HStack>
            <Text
              style={{
                color: "#000",
                fontWeight: "900",
                width: "90%",
                marginBottom:'6%'
              }}
            >
              Vehicle Allotment No : {uniqueNo}
            </Text>
            <View style={{
              width:'100%',
              display:'flex',
              flexDirection:'row',
              justifyContent:'space-around'
            }}>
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
                backgroundColor="green.700"
                onPress={saveData}
                isDisabled={btnDisable}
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

export default TruckIn;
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

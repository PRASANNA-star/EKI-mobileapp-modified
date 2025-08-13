import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  StatusBar,
  Dimensions,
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
// import { BarCodeScanner, BarCodeScannerResult } from "expo-barcode-scanner";
// import BarcodeMask from "react-native-barcode-mask";

import axios from "axios";
import { Alert } from "react-native";
//import UrlJson from "../Credentials/Front-End.json";
import { ScrollView } from "react-native";
import IP_CONFIG from "../IP_Config.json";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { FontAwesome } from "@expo/vector-icons";
import { useToast } from "@/components/ui/toast";
import { Center } from "@/components/ui/center";
import { VStack } from "@/components/ui/vstack";
import { HStack } from "@/components/ui/hstack";
import {
  FormControl,
  FormControlLabel,
  FormControlLabelText,
} from "@/components/ui/form-control";
import { Input, InputField } from "@/components/ui/input";
import { Button, ButtonText } from "@/components/ui/button";
import { Modal, ModalBody, ModalContent } from "@/components/ui/modal";
const OverflowPicking = ({ navigation }) => {
  const [superMarketShelfTag, setSuperMarketShelfTag] = React.useState("");
  const [superMarketShelfTagLocator, setSuperMarketShelfTagLocator] =
    React.useState("");
  const [superMarketShelfTagPartNo, setSuperMarketShelfTagPartNo] =
    React.useState("");
  const [locationTag, setlocationTag] = React.useState("");
  const [username, setUsername] = React.useState("");
  const [locationTagPartNo, setlocationTagPartNo] = React.useState("");
  const [locationTagLocator, setlocationTagLocator] = React.useState("");
  const [locationTagQty, setlocationTagQty] = React.useState("");
  const [isChanging, setIsChanging] = React.useState(false);
  const [uniqueSeqNo, setUniueSeqNo] = React.useState("");
  const [saveBtnDisable, setSaveBtnDisable] = React.useState(true);
  const [loading, setLoading] = React.useState(false);
  const locationRef = React.useRef();
  const shelfRef = React.useRef();
  const toast = useToast();
  const [org_id, setOrg_id] = React.useState("");
  const windowWidth = Dimensions.get("window").width;
  const windowHeight = Dimensions.get("window").height;
  const [transactionId, settransactionId] = React.useState(0);

  const RefreshData = () => {
    setSuperMarketShelfTag("");
    setlocationTag("");
    setlocationTagPartNo("");
    setlocationTagQty("");
    setlocationTagLocator("");
    setSuperMarketShelfTagLocator("");
    setSuperMarketShelfTagPartNo("");
    shelfRef.current.focus();
  };

  const debounceTimerRef = React.useRef(null);

  React.useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);
  React.useEffect(() => {
    (async () => {
      try {
        const value = await AsyncStorage.getItem("@loginDetails");
        if (value !== null) {
          console.log("value of loginLocation", JSON.parse(value));
          const x = JSON.parse(value);
          setUsername(x.USER_ID);
          console.log("Username", x.USER_ID);
        }
      } catch (e) {
        console.log("Error", e);
      }
    })();
  }, []);

  function formatDate(Propsdate) {
    const date = new Date(Propsdate);
    const formattedDate = `${String(date.getDate()).padStart(2, "0")}-${String(
      date.getMonth() + 1
    ).padStart(2, "0")}-${String(date.getFullYear()).slice(2, 4)}`;
    return formattedDate;
  }

  const superstoreTagValidationFunc = () => {
    const storeShelfTagVal = superMarketShelfTag.split("$");
    if (storeShelfTagVal.length > 2 || storeShelfTagVal.length < 2) {
      Alert.alert("Error", "Shelf Tag Invalid");
      setSuperMarketShelfTag("");
      shelfRef.current.focus();
    } else {
      const a = superMarketShelfTag.split("$");
      console.log("aaaaaa :", a);
      axios
        .post(`${IP_CONFIG.local}/api/isBulkStoreLocator`, {
          locator: a[1],
          subInv: "TEMP_LOC",
        })
        .then((res) => {
          console.log(
            "Response of Bulkputaway Barcode valid validation",
            res.data
          );
          if (res.data.isData == true) {
            toast.show({
              title: "Locator Matched",
              duration: 1000,
            });
            locationRef.current.focus();
          } else if (res.data.isData == false) {
            Alert.alert("Error", "This is not a TEMP_LOC locator");
            setSuperMarketShelfTag("");
            shelfRef.current.focus();
          }
        })
        .catch((err) => {
          console.log("Response of Bulkputaway Error :", err);
        });
      setSuperMarketShelfTagLocator(a[1]);
      setSuperMarketShelfTagPartNo(a[0]);
    }
  };

  const locationTagValidationFunc = () => {
    console.log("locationTagLength", locationTag.split("$").length);
    if (locationTag.split("$").length !== 9) {
      Alert.alert("Error", "Location Tag Invalid");
      setlocationTag("");
      locationRef.current.focus();
    } else {
      toast.show({
        title: "Tag Valid",
      });
      axios
        .get(
          `${IP_CONFIG.local}/api/OrgID/${locationTag
            .split("$")[0]
            .slice(0, 3)}`
        )
        .then((res) => {
          console.log("Res of Org", res.data);
          setOrg_id(res.data.org_id);
        })
        .catch((err) => {
          console.log("Err", err);
        });

      axios
        .post(`${IP_CONFIG.local}/api/overflowpickingScannedorNot`, {
          barcode: locationTag,
        })
        .then((res) => {
          console.log(
            "Response of Bulkputaway Barcode valid validation",
            res.data
          );
          // sethasData(res.data.isData);
          if (res.data.isData == true) {
            Alert.alert("Error", "Location Tag Already Scanned");
            setlocationTagPartNo("");
            setlocationTagQty("");
            setlocationTag("");
            setlocationTagLocator("");
            locationRef.current.focus();
          } else if (res.data.isData == false) {
            toast.show({
              title: "Tag New",
            });
            axios
              .post(`${IP_CONFIG.local}/api/RepPartNo`, {
                locationTagPartNo: locationTag.split("$")[2],
              })
              .then((res) => {
                console.log("Response of hasRepLocPartno", res.data);
                if (res.data.isData == true) {
                  toast.show({
                    title: res.data.message,
                  });
                  axios
                    .post(`${IP_CONFIG.local}/api/isLocatorRelatedPartNoRep`, {
                      itemCode: locationTag.split("$")[2],
                      locator: locationTag.split("$")[4],
                    })
                    .then((res) => {
                      console.log("REsp :", res.data);
                      if (res.data.isError == true) {
                        Alert.alert("Error", res.data.message);
                        setlocationTagPartNo("");
                        setlocationTagQty("");
                        setlocationTag("");
                        setlocationTagLocator("");
                        locationRef.current.focus();
                      } else if (res.data.isError == false) {
                        toast.show({
                          title: res.data.message,
                        });
                        axios
                          .post(
                            `${IP_CONFIG.local}/api/isSufficientStockOverflowPicking`,
                            {
                              itemCode: locationTag.split("$")[2],
                              onHandQty: locationTag.split("$")[3],
                              locator: superMarketShelfTag.split("$")[1],
                              subInv: "TEMP_LOC",
                            }
                          )
                          .then((res) => {
                            console.log(
                              "Response of isSufficientStock",
                              res.data
                            );
                            if (res.data.isData == false) {
                              Alert.alert("Error", res.data.message);
                              setlocationTag("");
                              setlocationTagLocator("");
                              setlocationTagPartNo("");
                              setlocationTagQty("");
                              locationRef.current.focus();
                            } else if (res.data.isData == true) {
                              toast.show({
                                title: res.data.message,
                              });
                              setSaveBtnDisable(false);
                            }
                          })
                          .catch((err) => {
                            console.log("Err", err);
                          });
                      }
                    })
                    .catch((err) => {
                      console.log("Error", err);
                    });
                } else if (res.data.isData == false) {
                  Alert.alert("Error", res.data.message);
                  setlocationTagPartNo("");
                  setlocationTagQty("");
                  setlocationTag("");
                  setlocationTagLocator("");
                  locationRef.current.focus();
                }
              })
              .catch((err) => {
                console.log("Err", err);
              });
          }
        })
        .catch((err) => {
          console.log("Response of Bulkputaway Error :", err);
        });

      const b = superMarketShelfTag.split("$");
      const a = locationTag.split("$");
      setlocationTagPartNo(a[2]);
      setlocationTagQty(a[3]);
      setlocationTagLocator(a[4]);
      setUniueSeqNo(a[8]);
      //setLocationlocator(a[4])
    }
  };

  const saveData = () => {
    setLoading(true);
    setSaveBtnDisable(true);
    (async () => {
      try {
        const value = await AsyncStorage.getItem("@loginDetails");
        if (value !== null) {
          console.log("value of loginLocation", JSON.parse(value));
          const x = JSON.parse(value);
          console.log("Username", x.USER_ID);
          setUsername(x.USER_ID);
        }
      } catch (e) {
        console.log("Error", e);
      }
    })();
    axios
      .get(`${IP_CONFIG.local}/api/transactionIdGet`)
      .then((res) => {
        console.log("Res of transaction id", res.data.transaction_id);
        // settransactionId(res.data.transaction_id + 1);
        axios
          .post(`${IP_CONFIG.local}/api/repenishmentPickingInsert`, {
            ORG_ID: org_id,
            TRANSACTION_ID: res.data.transaction_id + 1,
            TRANSACTION_DATE: formatDate(new Date()),
            STATUS: "COMPLETED",
            REMARKS: "",
            ITEM_CODE: locationTag.split("$")[2],
            ITEM_QTY: locationTag.split("$")[3],
            SOURCE_SUBINVENTORY: "TEMP_LOC",
            SOURCE_LOCATOR: superMarketShelfTag.split("$")[1],
            DESTINATION_SUBINVENTORY: "BULK_STORE",
            DESTINATION_LOCATOR: locationTag.split("$")[4],
            ORA_PROCESSED_TRANSACTION_ID: "",
            ORA_PROCESSED_TRANSACTION_DATE: "",
            ORA_ERROR_MSG: "",
            CREATION_DATE: formatDate(new Date()),
            CREATION_USER_ID: username,
            LAST_UPDATED_DATE: formatDate(new Date()),
            LAST_UPDATED_USER_ID: username,
            BARCODE: locationTag,
            UNIQUE_SEQ_NUM: locationTag.split("$")[8],
            PROGRAM_TYPE: "OVERFLOW PICKING",
            PROCESS_FLAG: "",
          })
          .then((res) => {
            console.log("Response Data", res.data.message);
            Alert.alert("Success", "Data Saved Successfully");
            setLoading(false);
            setSuperMarketShelfTag("");
            setSuperMarketShelfTagLocator("");
            setSuperMarketShelfTagPartNo("");
            setlocationTag("");
            setlocationTagLocator("");
            setlocationTagPartNo("");
            setlocationTagQty("");
            shelfRef.current.focus();
          })
          .catch((err) => {
            console.log("Error", err);
            Alert.alert("Error", "Data Not Saved");
          });
      })
      .catch((err) => {
        console.log("Error", err);
      });
  };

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
            <HStack space={2}>
              <FormControl
                width="40%"
                style={{
                  borderColor: "#a5f3fc",
                  borderWidth: 1,
                  display: "flex",
                  justifyContent: "center",
                }}
              >
                <Text
                  style={{
                    justifyContent: "center",
                    textAlign: "center",
                    fontSize: 12,
                  }}
                >
                  TEMP_LOC
                </Text>
              </FormControl>
              {/* <Icon
                name="arrow-forward-outline"
                width={36}
                height={36}
                fill="#000"
              /> */}
              <FontAwesome name="long-arrow-right" size={36} color="black" />
              <FormControl
                width="40%"
                style={{
                  borderColor: "#a5f3fc",
                  borderWidth: 1,
                  display: "flex",
                  justifyContent: "center",
                }}
              >
                <Text
                  style={{
                    justifyContent: "center",
                    textAlign: "center",
                    fontSize: 12,
                  }}
                >
                  BULK_STORAGE
                </Text>
              </FormControl>
            </HStack>
            <FormControl width="90%">
              <FormControlLabel>
                <FormControlLabelText>Shelf Tag</FormControlLabelText>
              </FormControlLabel>
              <Input width="100%" variant="underlined">
                <InputField
                  placeholder="Scan Shelf Tag"
                  placeholderTextColor="#000"
                  backgroundColor="#fff"
                  ref={shelfRef}
                  autoFocus
                  value={superMarketShelfTag}
                  onChangeText={(e) => {
                    setSuperMarketShelfTag(e);

                    if (debounceTimerRef.current) {
                      clearTimeout(debounceTimerRef.current);
                    }

                    debounceTimerRef.current = setTimeout(() => {
                      superstoreTagValidationFunc();
                    }, 500); // Adjust delay as needed
                  }}
                />
              </Input>
            </FormControl>
            <HStack width="90%" space={4}>
              <Text
                style={{
                  width: "50%",
                  fontWeight: "bold",
                }}
              >
                Sub Inv : TEMP_LOC
              </Text>
              <Text
                style={{
                  width: "50%",
                  fontWeight: "bold",
                }}
              >
                Locator : <Text>{superMarketShelfTagLocator}</Text>
              </Text>
            </HStack>
            <FormControl width="90%">
              <FormControlLabel>
                <FormControlLabelText>Location Tag</FormControlLabelText>
              </FormControlLabel>
              <Input width="100%" variant="underlined">
                <InputField
                  placeholder="Scan Location Tag"
                  placeholderTextColor="#000"
                  backgroundColor="#fff"
                  value={locationTag}
                  ref={locationRef}
                  onChangeText={(e) => {
                    setlocationTag(e);

                    if (debounceTimerRef.current) {
                      clearTimeout(debounceTimerRef.current);
                    }

                    debounceTimerRef.current = setTimeout(() => {
                      locationTagValidationFunc();
                    }, 500); // Adjust delay as needed
                  }}
                />
              </Input>
            </FormControl>
            <HStack width="90%" space={12}>
              <Text
                style={{
                  width: "50%",
                  fontWeight: "bold",
                }}
              >
                Part No : <Text>{locationTagPartNo}</Text>
              </Text>
              <Text
                style={{
                  width: "50%",
                  fontWeight: "bold",
                }}
              >
                Quantity : <Text>{locationTagQty}</Text>
              </Text>
            </HStack>
            <HStack width="90%" space={4}>
              <Text
                style={{
                  width: "50%",
                  fontWeight: "bold",
                }}
              >
                Sub Inv : BULK_STORAGE
              </Text>
              <Text
                style={{
                  width: "50%",
                  fontWeight: "bold",
                }}
              >
                Locator : <Text>{locationTagLocator}</Text>
              </Text>
            </HStack>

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
                onPress={RefreshData}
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
                isDisabled={saveBtnDisable}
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
                // onPress={refresh}
                size="lg"
              >
                Back
              </Button> */}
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
            </View>
          </VStack>
        </Center>
      </ImageBackground>
    </ScrollView>
  );
};

export default OverflowPicking;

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

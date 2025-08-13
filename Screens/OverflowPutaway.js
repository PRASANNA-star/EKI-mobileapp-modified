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

const OverflowPutaway = ({ navigation }) => {
  const [locationTag, setlocationTag] = React.useState("");
  const [storeShelfTag, setStoreShelfTag] = React.useState("");
  const [toSubInventory, settoSubInventory] = React.useState("");
  const [username, setUsername] = React.useState("");
  const [isChanging, setIsChanging] = React.useState(false);
  const [quantity, setQuantity] = React.useState("");
  const [PartNo, setPartNo] = React.useState("");
  const [locator, setlocator] = React.useState("");
  const [uniqueSeqNo, setUniueSeqNo] = React.useState("");
  const [bulkPartNo, setBulkPartNo] = React.useState("");
  const [hasData, sethasData] = React.useState(true);
  const [locationlocator, setLocationlocator] = React.useState("");
  const [ishasStock, setIsHasStock] = React.useState(false);
  const [btnDisable, setBtnDisable] = React.useState(true);
  const locationtagRef = React.useRef();
  const storeshelfRef = React.useRef();
  const [check1, setCheck1] = React.useState(false);
  const [check2, setCheck2] = React.useState(false);
  const [check3, setCheck3] = React.useState(false);
  const toast = useToast();
  const [org_id, setOrg_id] = React.useState("");
  const [transactionId, settransactionId] = React.useState(0);
  const windowWidth = Dimensions.get("window").width;
  const windowHeight = Dimensions.get("window").height;
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    (async () => {
      try {
        const value = await AsyncStorage.getItem("@loginDetails");
        if (value !== null) {
          console.log("value of loginLocation", JSON.parse(value));
          const x = JSON.parse(value);
          setUsername(x.USER_ID);
          console.log("Username", x.USER_ID);
          //setUsername(x.USER_ID);
        }
      } catch (e) {
        console.log("Error", e);
      }
    })();
  }, []);

  let debounceTimer = null;

  const debounceLocationTagValidation = (value) => {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      locationTagValidationFunc(value);
    }, 300);
  };

  const RefreshData = () => {
    setIsChanging(!isChanging);
    setStoreShelfTag("");
    setlocationTag("");
    setPartNo("");
    setQuantity("");
    setlocator("");
    settoSubInventory("");
    locationtagRef.current.focus();
  };

  function formatDate(Propsdate) {
    const date = new Date(Propsdate);
    const formattedDate = `${String(date.getDate()).padStart(2, "0")}-${String(
      date.getMonth() + 1
    ).padStart(2, "0")}-${String(date.getFullYear()).slice(2, 4)}`;
    return formattedDate;
  }

  const locationTagValidationFunc = (value) => {
    console.log("locationTagLength", value.split("$").length);

    if (value.split("$").length !== 9) {
      Alert.alert("Error", "Location Tag Invalid");
      setPartNo("");
      setQuantity("");
      setlocationTag("");
      locationtagRef.current.focus();
      return;
    }

    toast.show({ title: "Tag valid" });

    axios
      .get(`${IP_CONFIG.local}/api/OrgID/${value.split("$")[0].slice(0, 3)}`)
      .then((res) => {
        console.log("Res of Org", res.data);
        setOrg_id(res.data.org_id);
      })
      .catch((err) => console.log("Err", err));

    axios
      .post(`${IP_CONFIG.local}/api/overflowputawayScannedorNot`, {
        barcode: value,
      })
      .then((res) => {
        console.log("Response of Barcode validation", res.data);

        if (res.data.isData === true) {
          Alert.alert("Error", "Location Tag Already Scanned");
          setPartNo("");
          setQuantity("");
          setlocationTag("");
          locationtagRef.current.focus();
          return;
        }

        // If new tag
        toast.show({ title: "Tag New" });

        axios
          .post(`${IP_CONFIG.local}/api/overflowputawayPartNo`, {
            locationTagPartNo: value.split("$")[2],
          })
          .then((res) => {
            console.log("Response of hasbulkPartno", res.data);

            if (res.data.isData === true) {
              toast.show({ title: res.data.message });

              axios
                .post(
                  `${IP_CONFIG.local}/api/isPartnoandLocatorMatchOverflow`,
                  {
                    locationPartNo: value.split("$")[2],
                    locator: value.split("$")[4],
                    subInv: "STORE_RECV",
                  }
                )
                .then((res2) => {
                  console.log("RES :", res2.data);

                  if (res2.data.isData === true) {
                    toast.show({ title: res2.data.message });

                    axios
                      .post(
                        `${IP_CONFIG.local}/api/isSufficientStockOverflowPutaway`,
                        {
                          itemCode: value.split("$")[2],
                          onHandQty: value.split("$")[3],
                          subInv: "STORE_RECV",
                          locator: value.split("$")[4],
                        }
                      )
                      .then((res3) => {
                        console.log("isSufficientStock", res3.data);

                        if (res3.data.isData === false) {
                          Alert.alert("Alert", res3.data.message);
                          setPartNo("");
                          setQuantity("");
                          setlocationTag("");
                          locationtagRef.current.focus();
                        } else {
                          toast.show({ title: res3.data.message });
                          storeshelfRef.current.focus();
                        }
                      })
                      .catch((err) => console.log("Err", err));
                  } else {
                    Alert.alert("Error", res2.data.message);
                    setPartNo("");
                    setQuantity("");
                    setlocationTag("");
                    locationtagRef.current.focus();
                  }
                })
                .catch((err) => console.log("Error :", err));
            } else {
              Alert.alert("Error", res.data.message);
              setPartNo("");
              setQuantity("");
              setlocationTag("");
              locationtagRef.current.focus();
            }
          })
          .catch((err) => console.log("Err", err));
      })
      .catch((err) => console.log("ScannedorNot Error:", err));

    // Set values
    const b = storeShelfTag.split("$");
    const a = value.split("$");
    setPartNo(a[2]);
    setQuantity(a[3]);
    setUniueSeqNo(a[8]);
    setBulkPartNo(b[0]);
    setLocationlocator(a[4]);
  };

  const bulkstoreTagValidationFunc = () => {
    const storeShelfTagVal = storeShelfTag.split("$");
    if (storeShelfTagVal.length > 2 || storeShelfTagVal.length < 2) {
      Alert.alert("Error", "Shelf Tag Invalid");
      setStoreShelfTag("");
      storeshelfRef.current.focus();
    } else {
      toast.show({
        title: "Shelf Tag Valid",
      });
      axios
        .post(`${IP_CONFIG.local}/api/isBulkStoreLocator`, {
          locator: storeShelfTag.split("$")[1],
          subInv: "TEMP_LOC",
        })
        .then((res) => {
          console.log("Response", res.data);
          if (res.data.isData == false) {
            Alert.alert("Alert", res.data.message + " Locator");
            setStoreShelfTag("");
            storeshelfRef.current.focus();
          } else if (res.data.isData == true) {
            toast.show({
              title: res.data.message,
            });
            setBtnDisable(false);
          }
        })
        .catch((err) => {
          console.log("Error", err);
        });
    }
  };

  const saveData = async () => {
    setLoading(true);
    setBtnDisable(true);
    axios
      .get(`${IP_CONFIG.local}/api/transactionIdGet`)
      .then((res) => {
        console.log("Res of transaction id", res.data.transaction_id);
        // settransactionId(res.data.transaction_id + 1);
        axios
          .post(`${IP_CONFIG.local}/api/bulkputawayDataInsert`, {
            ORG_ID: org_id,
            TRANSACTION_ID: res.data.transaction_id + 1,
            TRANSACTION_DATE: formatDate(new Date()),
            STATUS: "COMPLETED",
            REMARKS: "",
            ITEM_CODE: locationTag.split("$")[2],
            ITEM_QTY: locationTag.split("$")[3],
            SOURCE_SUBINVENTORY: "STORE_RECV",
            SOURCE_LOCATOR: "",
            DESTINATION_SUBINVENTORY: "TEMP_LOC",
            DESTINATION_LOCATOR: locator,
            ORA_PROCESSED_TRANSACTION_ID: "",
            ORA_PROCESSED_TRANSACTION_DATE: "",
            ORA_ERROR_MSG: "",
            CREATION_DATE: formatDate(new Date()),
            CREATION_USER_ID: username,
            LAST_UPDATED_DATE: formatDate(new Date()),
            LAST_UPDATED_USER_ID: username,
            BARCODE: locationTag,
            UNIQUE_SEQ_NUM: uniqueSeqNo,
            PROGRAM_TYPE: "OVERFLOW PUTAWAY",
            PROCESS_FLAG: "",
          })
          .then((res) => {
            console.log("Response Data", res.data.message);
            Alert.alert("Success", "Data Saved Successfully");
            setLoading(false);
            RefreshData();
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
                  STORE_RECV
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
                  TEMP_LOC
                </Text>
              </FormControl>
            </HStack>
            <FormControl width="90%">
              <FormControlLabel>
                <FormControlLabelText>Location Tag</FormControlLabelText>
              </FormControlLabel>
              <Input width="100%" variant="underlined">
                <InputField
                  placeholderTextColor="#000"
                  backgroundColor="#fff"
                  value={locationTag}
                  ref={locationtagRef}
                  placeholder="Scan Location Tag"
                  autoFocus
                  onChangeText={(e) => {
                    setlocationTag(e);
                    if (e.split("$").length === 9) {
                      debounceLocationTagValidation(e);
                    }
                  }}
                  onSubmitEditing={() =>
                    debounceLocationTagValidation(locationTag)
                  }
                />
              </Input>
            </FormControl>
            <HStack width="90%" space={12}>
              <Text
                style={{
                  width: "50%",
                  fontWeight: "bold",
                  color: "blue",
                }}
              >
                Part No :{" "}
                <Text
                  style={{
                    color: "#000",
                    fontWeight: "normal",
                  }}
                >
                  {PartNo}
                </Text>
              </Text>
              <Text
                style={{
                  width: "50%",
                  fontWeight: "bold",
                  color: "blue",
                }}
              >
                Quantity :{" "}
                <Text
                  style={{
                    color: "#000",
                    fontWeight: "normal",
                  }}
                >
                  {quantity}
                </Text>
              </Text>
            </HStack>
            <HStack width="90%" space={4}>
              <Text
                style={{
                  width: "50%",
                  fontWeight: "bold",
                  color: "blue",
                }}
              >
                Sub Inv :{" "}
                <Text
                  style={{
                    color: "#000",
                    fontWeight: "normal",
                  }}
                >
                  STORE_RECV
                </Text>
              </Text>
              <Text
                style={{
                  width: "50%",
                  fontWeight: "bold",
                  color: "blue",
                }}
              >
                Locator :{" "}
                <Text
                  style={{
                    color: "#000",
                    fontWeight: "normal",
                  }}
                >
                  --
                </Text>
              </Text>
            </HStack>
            <FormControl width="90%">
              <FormControlLabel>
                <FormControlLabelText>Shelf Tag</FormControlLabelText>
              </FormControlLabel>
              <Input width="100%" variant="underlined">
                <InputField
                  placeholder="Shelf Tag"
                  placeholderTextColor="#000"
                  backgroundColor="#fff"
                  value={storeShelfTag}
                  onBlur={bulkstoreTagValidationFunc}
                  onChangeText={(e) => {
                    setStoreShelfTag(e);
                    setTimeout(() => {
                      console.log("Tagggggggg :", e.split("$"));
                      const b = e.split("$");
                      if (b && b.length == 2) {
                        setlocator(b[1]);
                      }
                    }, 0);
                  }}
                  ref={storeshelfRef}
                />
              </Input>
            </FormControl>
            <HStack width="90%" space={4}>
              <Text
                style={{
                  width: "50%",
                  fontWeight: "bold",
                  color: "blue",
                }}
              >
                Sub Inv :{" "}
                <Text
                  style={{
                    color: "#000",
                    fontWeight: "normal",
                  }}
                >
                  TEMP_LOC
                </Text>
              </Text>
              <Text
                style={{
                  width: "50%",
                  fontWeight: "bold",
                  color: "blue",
                }}
              >
                Locator :{" "}
                <Text
                  style={{
                    fontWeight: "normal",
                    color: "#000",
                  }}
                >
                  {locator}
                </Text>
              </Text>
            </HStack>
            <View               style={{
                width: "100%",
                display: "flex",
                flexDirection: "row",
                justifyContent: "space-around",
              }}>
              <Button
                paddingTop={3}
                paddingBottom={3}
                paddingLeft={5}
                paddingRight={5}
                borderRadius={0}
                backgroundColor="red.600"
                // onPress={approve}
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

export default OverflowPutaway;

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

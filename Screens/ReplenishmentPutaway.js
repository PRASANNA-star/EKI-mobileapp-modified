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
// import UrlJson from "../Credentials/Front-End.json";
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

let debounceTimer = null; // ✅ FIX

const ReplenishmentPutaway = ({ navigation }) => {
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
  const [loading, setLoading] = React.useState(false);

  const windowWidth = Dimensions.get("window").width;
  const windowHeight = Dimensions.get("window").height;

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

  const debounceLocationTagValidation = (tagValue) => {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      locationTagValidationFunc(tagValue);
    }, 300);
  };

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

  const locationTagValidationFunc = (value) => {
    const tagParts = value.split("$");
    if (tagParts.length !== 9) {
      Alert.alert("Error", "Location Tag Invalid");
      setPartNo("");
      setQuantity("");
      setlocationTag("");
      return; // ✅ FIX: Removed .focus() to prevent loop
    } else {
      toast.show({
        title: "Tag Valid",
      });

      setlocationTag(value); // ✅ Preserve valid tag

      axios
        .get(`${IP_CONFIG.local}/api/OrgID/${tagParts[0].slice(0, 3)}`)
        .then((res) => {
          setOrg_id(res.data.org_id);
        })
        .catch((err) => console.log("Err", err));

      axios
        .post(`${IP_CONFIG.local}/api/repenishmentputawayScannedorNot`, {
          barcode: value,
        })
        .then((res) => {
          if (res.data.isData === true) {
            Alert.alert("Error", "Location Tag Already Scanned");
            setPartNo("");
            setQuantity("");
            setlocationTag("");
            return;
          }

          toast.show({ title: "Tag New" });

          axios
            .post(`${IP_CONFIG.local}/api/repenishmentputawayPartNo`, {
              locationTagPartNo: tagParts[2],
            })
            .then((res) => {
              if (res.data.isData === true) {
                toast.show({ title: res.data.message });

                axios
                  .post(`${IP_CONFIG.local}/api/isPartnoandLocatorMatchRep`, {
                    locationPartNo: tagParts[2],
                    locator: tagParts[4],
                    subInv: "BULK_STORE",
                  })
                  .then((res) => {
                    if (res.data.isData === true) {
                      toast.show({ title: res.data.message });

                      axios
                        .post(
                          `${IP_CONFIG.local}/api/isSufficientStockRepenishmentPutaway`,
                          {
                            itemCode: tagParts[2],
                            onHandQty: tagParts[3],
                            subInv: "BULK_STORE",
                            locator: tagParts[4],
                          }
                        )
                        .then((res) => {
                          if (res.data.isData === false) {
                            Alert.alert("Alert", res.data.message);
                            setPartNo("");
                            setQuantity("");
                            setlocationTag("");
                          } else {
                            toast.show({ title: res.data.message });
                            storeshelfRef.current?.focus(); // ✅ SAFE focus
                          }
                        })
                        .catch((err) => console.log("Err", err));
                    } else {
                      Alert.alert("Error", res.data.message);
                      setPartNo("");
                      setQuantity("");
                      setlocationTag("");
                    }
                  })
                  .catch((err) => console.log("Error :", err));
              } else {
                Alert.alert("Error", res.data.message);
                setPartNo("");
                setQuantity("");
                setlocationTag("");
              }
            })
            .catch((err) => console.log("Err", err));
        })
        .catch((err) => console.log("Response of Bulkputaway Error :", err));

      const b = storeShelfTag.split("$");
      setPartNo(tagParts[2]);
      setQuantity(tagParts[3]);
      setUniueSeqNo(tagParts[8]);
      setBulkPartNo(b[0]);
      setLocationlocator(tagParts[4]);
    }
  };

  const bulkstoreTagValidationFunc = () => {
    const storeShelfTagVal = storeShelfTag.split("$");
    if (storeShelfTagVal.length > 2 || storeShelfTagVal.length < 2) {
      Alert.alert("Error", "Shelf Tag Invalid");
      setStoreShelfTag("");
      setlocator("");
      storeshelfRef.current.focus();
    } else if (locationTag.split("$")[2] !== storeShelfTag.split("$")[0]) {
      Alert.alert("Error", "Shelf Tag and Location Tag Part No Not Matched");
      setStoreShelfTag("");
      setlocator("");
      storeshelfRef.current.focus();
    } else {
      toast.show({
        title: "Shelf Tag and Location Tag Part No Matched",
      });
      axios
        .post(`${IP_CONFIG.local}/api/isBulkStoreLocator`, {
          locator: storeShelfTag.split("$")[1],
          subInv: "SUP_MARKET",
        })
        .then((res) => {
          console.log("Response", res.data);
          if (res.data.isData == false) {
            Alert.alert("Alert", res.data.message + " Locator");
            setStoreShelfTag("");
            setlocator("");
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
    //bulk putaway partno validation
    setLoading(true);
    setBtnDisable(true);
    axios
      .get(`${IP_CONFIG.local}/api/transactionIdGet`)
      .then((res) => {
        console.log("Res of transaction id", res.data.transaction_id);
        //settransactionId(res.data.transaction_id + 1);
        axios
          .post(`${IP_CONFIG.local}/api/bulkputawayDataInsert`, {
            ORG_ID: org_id,
            TRANSACTION_ID: res.data.transaction_id + 1,
            TRANSACTION_DATE: formatDate(new Date()),
            STATUS: "COMPLETED",
            REMARKS: "",
            ITEM_CODE: locationTag.split("$")[2],
            ITEM_QTY: locationTag.split("$")[3],
            SOURCE_SUBINVENTORY: "BULK_STORE",
            SOURCE_LOCATOR: locationTag.split("$")[4],
            DESTINATION_SUBINVENTORY: "SUP_MARKET",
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
            PROGRAM_TYPE: "REPLENISHMENT PUTAWAY",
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
            space='4xl'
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
                  BULK_STORE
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
                  SUPER_MARKET
                </Text>
              </FormControl>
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
                  ref={locationtagRef}
                  onChangeText={(e) => {
                    setlocationTag(e);
                  }}
                  onSubmitEditing={() => {
                    debounceLocationTagValidation(locationTag); // ✅ FIX
                  }}
                  autoFocus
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
            <HStack width="90%" space={12}>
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
                  BULK_STORE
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
                  {locationTag.split("$")[4]}
                </Text>
              </Text>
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
                  SUPER_MARKET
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
                <ButtonText>
                  Reset
                </ButtonText>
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

export default ReplenishmentPutaway;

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

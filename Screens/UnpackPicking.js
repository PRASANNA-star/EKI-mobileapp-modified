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
// import { Icon } from "react-native-eva-icons";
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
import {
  Select,
  SelectBackdrop,
  SelectContent,
  SelectDragIndicator,
  SelectDragIndicatorWrapper,
  SelectInput,
  SelectItem,
  SelectPortal,
  SelectTrigger,
} from "@/components/ui/select";
import { Input, InputField } from "@/components/ui/input";
import { Button, ButtonText } from "@/components/ui/button";
import { Modal, ModalBody, ModalContent } from "@/components/ui/modal";

const UnpackPicking = ({ navigation }) => {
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
  const [org_id, setOrg_id] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  // const [btnDisable,setBtnDisable] = React.useState(false)
  const [transactionId, settransactionId] = React.useState(0);
  const locationtagRef = React.useRef();
  const storeshelfRef = React.useRef();
  const toast = useToast();

  const windowWidth = Dimensions.get("window").width;
  const windowHeight = Dimensions.get("window").height;

  const RefreshData = () => {
    setIsChanging(!isChanging);

    setPartNo("");
    setQuantity("");
    setlocator("");
    settoSubInventory("");
    setStoreShelfTag("");
    setlocationTag("");
    locationtagRef.current.focus();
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
  let locationTagDebounceTimer = null;
  const locationTagValidationFunc = (value) => {
    if (locationTagDebounceTimer) clearTimeout(locationTagDebounceTimer);

    locationTagDebounceTimer = setTimeout(() => {
      const tagParts = value.split("$");

      if (tagParts.length !== 9) {
        Alert.alert("Error", "Location Tag Invalid");
        setlocationTag("");
        locationtagRef.current?.focus?.();
        return;
      }

      axios
        .get(`${IP_CONFIG.local}/api/OrgID/${tagParts[0].slice(0, 3)}`)
        .then((res) => setOrg_id(res.data.org_id))
        .catch((err) => console.log("Org ID Error", err));

      axios
        .post(`${IP_CONFIG.local}/api/unpackpickingScannedorNot`, {
          barcode: value,
        })
        .then((res) => {
          if (
            res.data.isData === true &&
            tagParts[8] === res.data.unique_seq_no &&
            res.data.program_type === "UNPACK PICKING"
          ) {
            Alert.alert("Error", "Location Tag Already Scanned");
            setPartNo("");
            setQuantity("");
            setlocationTag("");
            locationtagRef.current?.focus?.();
          } else {
            axios
              .post(`${IP_CONFIG.local}/api/hasBulkputawayPartNo`, {
                locationTagPartNo: tagParts[2],
              })
              .then((res) => {
                if (res.data.isData === true) {
                  toast.show({ title: res.data.message });

                  axios
                    .post(`${IP_CONFIG.local}/api/isPartnoandLocatorMatch`, {
                      locationPartNo: tagParts[2],
                      storeShelfTagLocator: tagParts[4],
                    })
                    .then((res) => {
                      if (res.data.isData === true) {
                        toast.show({ title: res.data.message });

                        axios
                          .post(
                            `${IP_CONFIG.local}/api/isSufficientStockUnpackPicking`,
                            {
                              itemCode: tagParts[2],
                              onHandQty: tagParts[3],
                              subInv: "UNPACK",
                              locator: tagParts[4],
                            }
                          )
                          .then((res) => {
                            if (res.data.isError === true) {
                              Alert.alert("Error", res.data.message);
                              setPartNo("");
                              setQuantity("");
                              setlocationTag("");
                              locationtagRef.current?.focus?.();
                            } else {
                              toast.show({ title: res.data.message });
                            }
                          });
                      } else {
                        Alert.alert("Error", res.data.message);
                        setPartNo("");
                        setQuantity("");
                        setlocationTag("");
                        locationtagRef.current?.focus?.();
                      }
                    });
                } else {
                  Alert.alert("Alert", res.data.message);
                  setPartNo("");
                  setQuantity("");
                  setlocationTag("");
                  locationtagRef.current?.focus?.();
                }
              });
          }
        })
        .catch((err) => {
          console.log("Barcode validation error", err);
        });

      const shelfParts = storeShelfTag.split("$");
      setPartNo(tagParts[2]);
      setQuantity(tagParts[3]);
      setUniueSeqNo(tagParts[8]);
      setBulkPartNo(shelfParts[0]);
      setLocationlocator(tagParts[4]);
    }, 300); // debounce delay
  };

  const bulkstoreTagValidationFunc = () => {
    const storeShelfTagVal = storeShelfTag.split("$");
    if (storeShelfTagVal.length > 2 || storeShelfTagVal.length < 2) {
      Alert.alert("Error", "Shelf Tag Invalid");
      setStoreShelfTag("");
      setlocator("");
      storeshelfRef.current.focus();
    } else {
      if (toSubInventory == "SUPER_MARKET") {
        if (locationTag.split("$")[2] !== storeShelfTag.split("$")[0]) {
          Alert.alert(
            "Error",
            "Location Tag and Shelf Tag Part No Not Matched"
          );
          setStoreShelfTag("");
          setlocator("");
          storeshelfRef.current.focus();
        } else {
          toast.show({
            title: "location and shelf tag matched",
          });

          setTimeout(() => {
            axios
              .post(`${IP_CONFIG.local}/api/isBulkStoreLocator`, {
                locator: storeShelfTag.split("$")[1],
                subInv:
                  toSubInventory == "SUPER_MARKET"
                    ? "SUP_MARKET"
                    : toSubInventory == "BULK_STORAGE"
                    ? "BULK_STORE"
                    : toSubInventory,
              })
              .then((res) => {
                console.log("REs", res.data.message);
                if (res.data.Status == "Success") {
                  toast.show({
                    title: res.data.message,
                  });
                  setBtnDisable(false);
                  console.log("Uername", username);
                } else if (res.data.Status == "Error") {
                  Alert.alert(res.data.Status, res.data.message + " Locator");
                  // settoSubInventory("");
                  setStoreShelfTag("");
                  storeshelfRef.current.focus();
                }
              })
              .catch((err) => {
                console.log("Error", err);
              });
          }, 0);
        }
      } else if (toSubInventory == "BULK_STORAGE") {
        if (locationTag.split("$")[2] !== storeShelfTag.split("$")[0]) {
          Alert.alert(
            "Error",
            "Location Tag and Shelf Tag Part No Not Matched"
          );
          setStoreShelfTag("");
          setlocator("");
          storeshelfRef.current.focus();
        } else if (locationTag.split("$")[4] !== storeShelfTag.split("$")[1]) {
          Alert.alert(
            "Error",
            "Location Tag and Shelf Tag Locators Not Matched"
          );
          setStoreShelfTag("");
          setlocator("");
          storeshelfRef.current.focus();
        } else {
          toast.show({
            title: "location and shelf tag matched",
          });

          setTimeout(() => {
            axios
              .post(`${IP_CONFIG.local}/api/isBulkStoreLocator`, {
                locator: storeShelfTag.split("$")[1],
                subInv:
                  toSubInventory == "SUPER_MARKET"
                    ? "SUP_MARKET"
                    : toSubInventory == "BULK_STORAGE"
                    ? "BULK_STORE"
                    : toSubInventory,
              })
              .then((res) => {
                console.log("REs", res.data.message);
                if (res.data.Status == "Success") {
                  toast.show({
                    title: res.data.message,
                  });
                  setBtnDisable(false);
                  console.log("Uername", username);
                } else if (res.data.Status == "Error") {
                  Alert.alert(res.data.Status, res.data.message + " Locator");
                  // settoSubInventory("");
                  setStoreShelfTag("");
                  storeshelfRef.current.focus();
                }
              })
              .catch((err) => {
                console.log("Error", err);
              });
          }, 1000);
        }
      }
    }
  };

  const saveData = async () => {
    setLoading(true);
    axios
      .get(`${IP_CONFIG.local}/api/transactionIdGet`)
      .then((res) => {
        console.log("Res of transaction id", res.data.transaction_id);
        //  settransactionId(res.data.transaction_id++);
        console.log("Trans", res.data.transaction_id);
        axios
          .post(`${IP_CONFIG.local}/api/bulkputawayDataInsert`, {
            ORG_ID: org_id,
            TRANSACTION_ID: res.data.transaction_id + 1,
            TRANSACTION_DATE: formatDate(new Date()),
            STATUS: "COMPLETED",
            REMARKS: "",
            ITEM_CODE: locationTag.split("$")[2],
            ITEM_QTY: locationTag.split("$")[3],
            SOURCE_SUBINVENTORY: "UNPACK",
            SOURCE_LOCATOR: "",
            DESTINATION_SUBINVENTORY:
              toSubInventory == "SUPER_MARKET"
                ? "SUP_MARKET"
                : toSubInventory == "BULK_STORAGE"
                ? "BULK_STORE"
                : toSubInventory,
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
            PROGRAM_TYPE: "UNPACK PICKING",
            PROCESS_FLAG: "",
          })
          .then((res) => {
            console.log("Response Data", res.data.message);
            Alert.alert("Success", "Data Saved Successfully");
            setBtnDisable(true);
            setLoading(false);

            setPartNo("");
            setQuantity("");
            setlocator("");
            settoSubInventory("");
            setStoreShelfTag("");
            setlocationTag("");
            locationtagRef.current.focus();
            // RefreshData();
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

  const closeModal = () => {
    setLoading(false);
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
                  UNPACK
                </Text>
              </FormControl>
              {/* <Icon
                  name="arrow-forward-outline"
                  width={36}
                  height={36}
                  fill="#000"
                /> */}
              <FontAwesome name="long-arrow-right" size={36} color="black" />
              <FormControl width="40%">
                {/* <Select
                  width="100%"
                  placeholder="Sub-Inventory-2"
                  borderRadius={0}
                  selectedValue={toSubInventory}
                  onValueChange={(itemValue, itemIndex) => {
                    settoSubInventory(itemValue);
                    setStoreShelfTag("");
                    setlocator("");

                    storeshelfRef.current.focus();
                  }}
                  placeholderTextColor="#000"
                  variant="outline"
                >
                  <Select.Item value="BULK_STORAGE" label="BULK_STORAGE" />
                  <Select.Item value="SUPER_MARKET" label="SUPER_MARKET" />
                </Select> */}
                <Select
                  selectedValue={toSubInventory}
                  onValueChange={(itemValue, itemIndex) => {
                    settoSubInventory(itemValue);
                    setStoreShelfTag("");
                    setlocator("");

                    storeshelfRef.current.focus();
                  }}
                >
                  <SelectTrigger variant="outline" size="md">
                    <SelectInput placeholder="Sub-Inventory-2" />
                    {/* <SelectIcon className="mr-3" as={ChevronDownIcon} /> */}
                  </SelectTrigger>
                  <SelectPortal>
                    <SelectBackdrop />
                    <SelectContent>
                      <SelectDragIndicatorWrapper>
                        <SelectDragIndicator />
                      </SelectDragIndicatorWrapper>
                      <SelectItem label="BULK_STORAGE" value="BULK_STORAGE" />
                      <SelectItem label="SUPER_MARKET" value="SUPER_MARKET" />
                    </SelectContent>
                  </SelectPortal>
                </Select>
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
                  autoFocus
                  onChangeText={(e) => {
                    setlocationTag(e);
                    locationTagValidationFunc(e); // run debounce on every change
                  }}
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
                  UNPACK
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
                  {toSubInventory}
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
            </View>
          </VStack>
        </Center>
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
      </ImageBackground>
    </ScrollView>
  );
};

export default UnpackPicking;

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

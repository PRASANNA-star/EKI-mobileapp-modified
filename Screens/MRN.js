import React, { useState } from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Alert,
  ScrollView,
  Dimensions,
  Image,
  useWindowDimensions,
} from "react-native";
import * as ScreenOrientation from "expo-screen-orientation";
// import {
//   Box,
//   Center,
//   VStack,
//   FormControl,
//   Input,
//   Stack,
//   Heading,
//   Button,
//   useToast,
//   HStack,
//   Pressable,
//   Modal,
//   WarningOutlineIcon,
//   KeyboardAvoidingView,
//   Spinner,
//   Select,
//   AlertDialog,
// } from "native-base";
// import { BarCodeScanner, BarCodeScannerResult } from "expo-barcode-scanner";
// import BarcodeMask from "react-native-barcode-mask";
import axios from "axios";
// import { Alert } from "react-native";
// import { SelectList } from "react-native-dropdown-select-list";
//import Loading from "../assets/mrn-loading.gif";
//import DocumentLoader from "./Components/DocumentLoader";
import IP_CONFIG from "../IP_Config.json";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { HStack } from "@/components/ui/hstack";
import {
  FormControl,
  FormControlLabel,
  FormControlLabelText,
} from "@/components/ui/form-control";
import { Input, InputField } from "@/components/ui/input";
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
import { VStack } from "@/components/ui/vstack";
import { Button, ButtonGroup, ButtonText } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogBody,
  AlertDialogCloseButton,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
} from "@/components/ui/alert-dialog";
import { Modal, ModalBody, ModalContent } from "@/components/ui/modal";
import { Center } from "@/components/ui/center";
// import UrlJson  from "../Credentials/Front-End.json"

const MRN = ({ navigation }) => {
  const [hasPermission, setHasPermission] = React.useState(null);
  // const [type, setType] = React.useState(BarCodeScanner.Constants.Type.back);
  const [scanned, setScanned] = React.useState(true);
  const [savebtn, setSaveBtn] = React.useState(false);
  const [ScreenHeight, setScreenHeight] = React.useState("");
  const [ScreenWidth, setScreenWidth] = React.useState("");
  const [MRN_Number, setMRN_Number] = React.useState("");
  const [MRN_Date, setMRN_Date] = React.useState("");
  const [Supplier_Name, setSupplier_Name] = React.useState("");
  const [EntryPerson, setEntryPerson] = React.useState("");
  const [lodaingData, setLoadingData] = React.useState(true);
  const [dataNewArray, setDataNewArray] = React.useState();
  const [entryPersonArray, setentryPersonArray] = React.useState();
  const [mrnNoAlready, setMrnNoAlready] = React.useState(false);
  const [trigger, setTrigger] = React.useState(false);
  const [isOpen, setIsOpen] = React.useState(false);
  const [payloadNewData, setPayloadNewData] = React.useState();
  const [saveDataBtn, setSaveDataBtn] = React.useState(false);
  const [username, setUsername] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const prevOrientationRef = React.useRef(null);

  const onClose = (flag) => {
    // setIsOpen(false);
    if (flag == true) {
      setIsOpen(false);
      //console.log("Payload Data :::::::::::::", payloadNewData);
    } else if (flag == false) {
      setIsOpen(false);
    }
  };

  const cancelRef = React.useRef(null);
  const arr = [
    "PO Date",
    "PO Number",
    "Item",
    "Description",
    "MRN Quantity",
    "Actual Quantity",
    "Shortage",
    "No Of Boxes",
    "Remarks",
  ];
  React.useEffect(() => {
    axios
      .get(`${IP_CONFIG.local}/api/entryPersonLov`)
      .then((res) => {
        // console.log("Response of Employee LOV", res.data);
        setentryPersonArray(res.data);
      })
      .catch((err) => {
        console.log("Error in Employee LOV", err);
      });

    // setMRN_Date(String(new Date()).slice(0, 15));
    (async () => {
      try {
        const value = await AsyncStorage.getItem("@loginDetails");
        if (value !== null) {
          // console.log("value of loginLocation", JSON.parse(value));
          const x = JSON.parse(value);
          setUsername(x.USER_ID);
          //  console.log("Username", x.USER_ID);
        }
      } catch (e) {
        console.log("Error", e);
      }
    })();
  }, []);

  React.useEffect(() => {
    const ScreenW = Dimensions.get("window").width;
    const ScreenH = Dimensions.get("window").height;

    console.log("current Date");
    setScreenHeight(ScreenH);
    setScreenWidth(ScreenW);
    setTimeout(() => {
      setLoadingData(false);
    }, 1000);

    const lockScreenOrientation = async () => {
      try {
        await ScreenOrientation.lockAsync(
          ScreenOrientation.OrientationLock.ALL
        );
      } catch (err) {
        console.error("Screen orientation lock failed:", err);
      }
    };

    lockScreenOrientation();

    // Optional cleanup
    // return () => {
    //   ScreenOrientation.unlockAsync();
    // };
  }, [Dimensions.get("window").width, Dimensions.get("window").height]);

  const handleBarCodeScanned = (scanningResult) => {
    if (scanned == false) {
      const { type, data, bounds: { origin } = {} } = scanningResult;
      // console.log("Barcode scanning Result", scanningResult);
      // @ts-ignore
      console.log("Barcode scanning Result", scanningResult.data);
      const createdArray = scanningResult.data.split("$");
      console.log("CCCCCCCCCCCCCCCC :", createdArray[0]);
      if (createdArray.length !== 5) {
        Alert.alert("Invalid Error", "MRN Sticker Barcode Invalid");
        setScanned(true);
      } else {
        Alert.alert("Success", "MRN Scanning Successfully....");
        //MrnFindData(createdArray[0]);
        //setMRN_Number(createdArray[0]);
        setScanned(true);
      }
      // const reJson = JSON.parse(scanningResult.data);
      // console.log("reJson",reJson)
    }
  };

  // if (hasPermission === null) {
  //   return <Text>Requesting for camera permission</Text>;
  // }

  // if (hasPermission === false) {
  //   return <Text>No access to camera</Text>;
  // }

  const handleInputChange = (text, index, field) => {
    const newDataArray = dataNewArray.map((item, i) => {
      if (i === index) {
        return { ...item, [field]: text };
      }
      return item;
    });
    setDataNewArray(newDataArray);
  };

  function formatDate(Propsdate) {
    const date = new Date(Propsdate);
    const formattedDate = `${date.getFullYear()}-${String(
      date.getMonth() + 1
    ).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")} ${String(
      date.getHours()
    ).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}:${String(
      date.getSeconds()
    ).padStart(2, "0")}`;
    return formattedDate;
  }

  const newFunc = () => {
    console.log("MRN :", MRN_Number);
    setMRN_Number(MRN_Number.split("$")[0]);
    MrnFindData(MRN_Number.split("$")[0]);
  };

  const MrnFindData = (mrn) => {
    console.log("Entry Person :", mrn);
    axios
      .get(`${IP_CONFIG.local}/api/mrnNoCheck/${mrn}`)
      .then((res) => {
        console.log("RES :", res.data);
        // setMrnNoAlready(res.data.MrnNoAlready)
        if (res.data.MrnNoAlready == true) {
          Alert.alert("Error", "MRN Already Acknowledged");
          setMRN_Number("");

          // setScanned(true);
        } else if (res.data.MrnNoAlready == false) {
          axios
            .get(`${IP_CONFIG.local}/api/mrnGetData/${mrn}`)
            .then((res) => {
              console.log("Response of MRN Data", res.data);

              setDataNewArray(res.data);
              setSupplier_Name(res.data[0].SUPPLIER_NAME);
              console.log(
                "MRN Date :",
                String(res.data[0].MRN_DATE).slice(0, 10)
              );
              const d = String(res.data[0].MRN_DATE).slice(0, 4);
              const d1 = String(res.data[0].MRN_DATE).slice(5, 7);
              const d2 = String(res.data[0].MRN_DATE).slice(8, 10);
              console.log("----||-- :", `${d} : ${d1} : ${d2}`);
              setMRN_Date(String(`${d2}-${d1}-${d}`));
              Alert.alert("Sucess", `Data Fetched Successfully`);
              console.log("TTY :", EntryPerson);
            })
            .catch((err) => {
              console.log("Error", err);
              Alert.alert(
                "Error",
                `MRN No Not Available for Receipt Acknowledgement`
              );
              setMRN_Number("");
            });
          // setScanned(true);
        }
      })
      .catch((err) => {
        console.log("Err :", err);
      });
  };

  const handleAddNewData = async () => {
    console.log("Entry Person 8888:", EntryPerson);
    setPayloadNewData(
      dataNewArray.map((x, i) => {
        return {
          MRN_NUMBER: String(x.MRN_NUMBER),
          MRN_DATE: formatDate(x.MRN_DATE),
          SUPPLIER_NAME: x.SUPPLIER_NAME,
          PO_NUMBER: String(x.PO_NUMBER),
          PO_DATE: formatDate(x.PO_DATE),
          ITEM: x.ITEM,
          DESCRIPTION: x.DESCRIPTION,
          QUALITY_CHECK: "N",
          UNPACK: "N",
          LOCATION: "N",
          MRN_QUANTITY: Number(x.MRN_QUANTITY),
          SHIPMENT_LINE_ID: x.SHIPMENT_LINE_ID,
          SHIPMENT_HEADER_ID: x.SHIPMENT_HEADER_ID,
          LINE_NUM: x.LINE_NUM,
          PO_RELEASE_ID: x.PO_RELEASE_ID,
          ACTUAL_QUANTITY: x.ACTUAL_QUANTITY,
          NO_OF_BOXES: x.NO_OF_BOXES,
          CREATION_DATE: formatDate(new Date()),
          CREATED_BY: username,
          LAST_UPDATED_BY: username,
          LAST_UPDATE_LOGIN: null,
          LAST_UPDATE_DATE: formatDate(new Date()),
          REQUEST_ID: null,
          QRCODE: null,
          IMAGE: null,
          STATUS: null,
          RECEIPT_STATUS: null,
          PO_SHIPMENT_NO: null,
          ENTRY_PERSON: EntryPerson,
          REMARKS: x.REMARKS,
          SHORTAGE: x.MRN_QUANTITY - x.ACTUAL_QUANTITY,
          P_FLAG: "N",
          RCV_LINE_ID: x.SHIPMENT_LINE_ID,
          RCV_HEADER_ID: x.SHIPMENT_HEADER_ID,
          ORG_ID: x.ORG_ID,
        };
      })
    );

    if (dataNewArray.some((x) => x.ACTUAL_QUANTITY > x.MRN_QUANTITY)) {
      Alert.alert(
        "Alert",
        "Acknowledged Quantity is Greater than MRN Quantity"
      );
    } else if (dataNewArray.some((x) => x.ACTUAL_QUANTITY == "")) {
      Alert.alert("Error", "Please Enter Actual Quantity");
    } else if (EntryPerson == "") {
      Alert.alert("Error", "Please Select the Entry Person");
    } else if (dataNewArray.some((x) => x.ACTUAL_QUANTITY < x.MRN_QUANTITY)) {
      Alert.alert(
        "Confirm",
        "Acknowledgement Quantity is less than MRN Quantity - Material Shortage Exisit?",
        [
          {
            text: "Cancel",
            style: "cancel",
            onPress: () => console.log("User cancelled data send"),
          },
          {
            text: "OK",
            onPress: () => {
              setLoading(true);
              const x = dataNewArray.map((x, i) => {
                return {
                  MRN_NUMBER: String(x.MRN_NUMBER),
                  MRN_DATE: formatDate(x.MRN_DATE),
                  SUPPLIER_NAME: x.SUPPLIER_NAME,
                  PO_NUMBER: String(x.PO_NUMBER),
                  PO_DATE: formatDate(x.PO_DATE),
                  ITEM: x.ITEM,
                  DESCRIPTION: x.DESCRIPTION,
                  QUALITY_CHECK: "N",
                  UNPACK: "N",
                  LOCATION: "N",
                  MRN_QUANTITY: Number(x.MRN_QUANTITY),
                  SHIPMENT_LINE_ID: x.SHIPMENT_LINE_ID,
                  SHIPMENT_HEADER_ID: x.SHIPMENT_HEADER_ID,
                  LINE_NUM: x.LINE_NUM,
                  PO_RELEASE_ID: x.PO_RELEASE_ID,
                  ACTUAL_QUANTITY: x.ACTUAL_QUANTITY,
                  NO_OF_BOXES: x.NO_OF_BOXES,
                  CREATION_DATE: formatDate(new Date()),
                  CREATED_BY: username,
                  LAST_UPDATED_BY: username,
                  LAST_UPDATE_LOGIN: null,
                  LAST_UPDATE_DATE: formatDate(new Date()),
                  REQUEST_ID: null,
                  QRCODE: null,
                  IMAGE: null,
                  STATUS: null,
                  RECEIPT_STATUS: null,
                  PO_SHIPMENT_NO: null,
                  ENTRY_PERSON: EntryPerson,
                  REMARKS: x.REMARKS,
                  SHORTAGE: x.MRN_QUANTITY - x.ACTUAL_QUANTITY,
                  P_FLAG: "N",
                  RCV_LINE_ID: x.SHIPMENT_LINE_ID,
                  RCV_HEADER_ID: x.SHIPMENT_HEADER_ID,
                  ORG_ID: x.ORG_ID,
                };
              });

              axios
                .post(`${IP_CONFIG.local}/api/MrnInsert`, {
                  data: x,
                })
                .then((res) => {
                  console.log("Post Response", res);
                  Alert.alert(
                    "Success",
                    "MRN Acknowledgement Process Completed Successfully"
                  );
                  setLoading(false);
                  setDataNewArray();

                  setMRN_Date("");
                  setMRN_Number("");
                  setSupplier_Name("");
                })
                .catch((err) => {
                  console.log("Error in Post", err);
                  setLoading(false);
                });
            },
          },
        ]
      );
    } else {
      Alert.alert("Confirm", "MRN Doesn't Have Any Shortage?", [
        {
          text: "Cancel",
          style: "cancel",
          onPress: () => console.log("User cancelled data send"),
        },
        {
          text: "OK",
          onPress: () => {
            setLoading(true);
            const x = dataNewArray.map((x, i) => {
              return {
                MRN_NUMBER: String(x.MRN_NUMBER),
                MRN_DATE: formatDate(x.MRN_DATE),
                SUPPLIER_NAME: x.SUPPLIER_NAME,
                PO_NUMBER: String(x.PO_NUMBER),
                PO_DATE: formatDate(x.PO_DATE),
                ITEM: x.ITEM,
                DESCRIPTION: x.DESCRIPTION,
                QUALITY_CHECK: "N",
                UNPACK: "N",
                LOCATION: "N",
                MRN_QUANTITY: Number(x.MRN_QUANTITY),
                SHIPMENT_LINE_ID: x.SHIPMENT_LINE_ID,
                SHIPMENT_HEADER_ID: x.SHIPMENT_HEADER_ID,
                LINE_NUM: x.LINE_NUM,
                PO_RELEASE_ID: x.PO_RELEASE_ID,
                ACTUAL_QUANTITY: x.ACTUAL_QUANTITY,
                NO_OF_BOXES: x.NO_OF_BOXES,
                CREATION_DATE: formatDate(new Date()),
                CREATED_BY: username,
                LAST_UPDATED_BY: username,
                LAST_UPDATE_LOGIN: null,
                LAST_UPDATE_DATE: formatDate(new Date()),
                REQUEST_ID: null,
                QRCODE: null,
                IMAGE: null,
                STATUS: null,
                RECEIPT_STATUS: null,
                PO_SHIPMENT_NO: null,
                ENTRY_PERSON: EntryPerson,
                REMARKS: x.REMARKS,
                SHORTAGE: x.MRN_QUANTITY - x.ACTUAL_QUANTITY,
                P_FLAG: "N",
                RCV_LINE_ID: x.SHIPMENT_LINE_ID,
                RCV_HEADER_ID: x.SHIPMENT_HEADER_ID,
                ORG_ID: x.ORG_ID,
              };
            });

            axios
              .post(`${IP_CONFIG.local}/api/MrnInsert`, {
                data: x,
              })
              .then((res) => {
                console.log("Post Response", res);
                Alert.alert(
                  "Success",
                  "MRN Acknowledgement Process Completed Successfully"
                );
                setLoading(false);
                setDataNewArray();

                setMRN_Date("");
                setMRN_Number("");
                setSupplier_Name("");
              })
              .catch((err) => {
                console.log("Error in Post", err);
                setLoading(false);
              });
          },
        },
      ]);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
      // style={{
      //   width: Dimensions.get("window").width,
      //   height: Dimensions.get("window").height,
      // }}
      >
        <HStack
          style={{
            width: "100%",
            marginBottom: 20,
            marginTop: 20,
            alignItems: "center",
            display: "flex",
            justifyContent: "space-around",
          }}
        >
          <FormControl width="45%">
            <FormControlLabel>
              <FormControlLabelText>MRN No</FormControlLabelText>
            </FormControlLabel>
            <Input width="100%">
              <InputField
                placeholder="Scan MRN Sticker"
                backgroundColor="blue.100"
                value={MRN_Number}
                onChangeText={(e) => setMRN_Number(e)}
                autoFocus
                onBlur={newFunc}
                //readOnly
                // rightElement={
                //   <Button
                //     backgroundColor="blue.500"
                //     style={{
                //       alignSelf: "center",
                //     }}
                //     onPress={() => setScanned(false)}
                //   >
                //     <Text
                //       style={{
                //         fontSize: 16,
                //         color: "#fff",
                //       }}
                //     >
                //       Scan
                //     </Text>
                //   </Button>
                // }
              />
            </Input>
          </FormControl>
          <FormControl width="45%">
            <FormControlLabel>
              <FormControlLabelText>MRN Date</FormControlLabelText>
            </FormControlLabel>
            <Input width="100%">
              <InputField
                placeholder="Auto fetch"
                backgroundColor="blue.100"
                value={MRN_Date}
                //  onChangeText={(e) => setMRN_Number(e)}

                readOnly
              />
            </Input>
          </FormControl>
        </HStack>
        <HStack
          style={{
            marginBottom: 20,
            marginTop: 20,
            alignItems: "center",
            display: "flex",
            justifyContent: "space-around",
          }}
        >
          <FormControl width="45%">
            <FormControlLabel>
              <FormControlLabelText>Supplier Name</FormControlLabelText>
            </FormControlLabel>
            <Input width="100%">
              <InputField
                placeholder=""
                backgroundColor="blue.100"
                value={Supplier_Name}
                //  onChangeText={(e) => setMRN_Number(e)}
                readOnly
              />
            </Input>
          </FormControl>
          <FormControl width="45%">
            <FormControlLabel>
              <FormControlLabelText>Entry Person</FormControlLabelText>
            </FormControlLabel>
            {/* <Select
              width="100%"
              placeholder="Choose Entry Person"
              borderRadius={8}
              selectedValue={EntryPerson}
              onValueChange={(itemValue, itemIndex) => {
                setEntryPerson(itemValue);
                console.log("item Val       :", itemValue);
              }}
              placeholderTextColor="#000"
            >
              {entryPersonArray &&
                entryPersonArray.map((x, i) => {
                  return (
                    <Select.Item
                      value={x.EMPLOYEE_NAME}
                      label={x.EMPLOYEE_NAME}
                    />
                  );
                })}
            </Select> */}

            <Select
              selectedValue={EntryPerson}
              onValueChange={(itemValue, itemIndex) => {
                setEntryPerson(itemValue);
                console.log("item Val       :", itemValue);
              }}
              width="100%"
              placeholder="Choose Entry Person"
            >
              <SelectTrigger variant="outline" size="md">
                <SelectInput placeholder="To-Subinventory" />
                {/* <SelectIcon className="mr-3" as={ChevronDownIcon} /> */}
              </SelectTrigger>
              <SelectPortal>
                <SelectBackdrop />
                <SelectContent>
                  <SelectDragIndicatorWrapper>
                    <SelectDragIndicator />
                  </SelectDragIndicatorWrapper>
                  {entryPersonArray &&
                    entryPersonArray.map((x, i) => {
                      return (
                        <SelectItem
                          value={x.EMPLOYEE_NAME}
                          label={x.EMPLOYEE_NAME}
                        />
                      );
                    })}
                </SelectContent>
              </SelectPortal>
            </Select>
          </FormControl>
        </HStack>
        <ScrollView
          horizontal={true}
          vertical={true}
          style={{
            width: "100%",
            height: "100%",
          }}
        >
          <VStack height="100%">
            <HStack
              width="100%"
              style={{
                backgroundColor: "#fce4",
              }}
            >
              {arr.map((x, i) => {
                return (
                  <Text
                    style={{
                      width: (Dimensions.get("window").width * 2) / 4,
                      padding: 8,
                      borderWidth: 1,
                      borderColor: "#000",
                      textAlign: "center",
                      fontWeight: "bold",
                      backgroundColor: "#fce510",
                    }}
                    key={i}
                  >
                    {x}
                  </Text>
                );
              })}
            </HStack>

            {dataNewArray &&
              dataNewArray.map((x, i) => {
                return (
                  <HStack
                    width="100%"
                    key={i}
                    alignItems="center"
                    textAlign="center"
                  >
                    <Text
                      style={{
                        width: (Dimensions.get("window").width * 2) / 4,
                        padding: 2,
                        borderWidth: 1,
                        borderTopWidth: 0,
                        textAlign: "center",
                        fontSize: Dimensions.get("window").width / 40,
                        height:
                          Dimensions.get("window").width >= 400
                            ? ScreenHeight / 24
                            : ScreenHeight / 12,
                        paddingTop: 8,
                      }}
                    >
                      {String(x.PO_DATE).slice(0, 10)}
                    </Text>
                    <Text
                      style={{
                        width: (Dimensions.get("window").width * 2) / 4,
                        padding: 2,
                        borderWidth: 1,
                        borderTopWidth: 0,
                        textAlign: "center",
                        fontSize: Dimensions.get("window").width / 40,
                        height:
                          Dimensions.get("window").width >= 400
                            ? ScreenHeight / 24
                            : ScreenHeight / 12,
                        paddingTop: 8,
                      }}
                    >
                      {x.PO_NUMBER}
                    </Text>
                    <Text
                      style={{
                        width: (Dimensions.get("window").width * 2) / 4,
                        padding: 2,
                        borderWidth: 1,
                        borderTopWidth: 0,
                        textAlign: "center",
                        fontSize: Dimensions.get("window").width / 40,
                        height:
                          Dimensions.get("window").width >= 400
                            ? ScreenHeight / 24
                            : ScreenHeight / 12,
                        paddingTop: 8,
                      }}
                    >
                      {x.ITEM}
                    </Text>
                    <Text
                      style={{
                        width: (Dimensions.get("window").width * 2) / 4,
                        padding: 2,
                        borderWidth: 1,
                        borderTopWidth: 0,
                        textAlign: "center",
                        fontSize: Dimensions.get("window").width / 40,
                        height:
                          Dimensions.get("window").width >= 400
                            ? ScreenHeight / 24
                            : ScreenHeight / 12,
                        paddingTop: 8,
                      }}
                    >
                      {x.DESCRIPTION}
                    </Text>
                    <Text
                      style={{
                        width: (Dimensions.get("window").width * 2) / 4,
                        padding: 2,
                        borderWidth: 1,
                        borderTopWidth: 0,
                        textAlign: "center",
                        fontSize: Dimensions.get("window").width / 40,
                        height:
                          Dimensions.get("window").width >= 400
                            ? ScreenHeight / 24
                            : ScreenHeight / 12,
                        paddingTop: 8,
                      }}
                    >
                      {String(x.MRN_QUANTITY)}
                    </Text>
                    <FormControl
                      style={{
                        width: (Dimensions.get("window").width * 2) / 4,
                        padding: 2,
                        borderWidth: 1,
                        borderTopWidth: 0,
                        textAlign: "center",
                        fontSize: Dimensions.get("window").width / 40,
                        height:
                          Dimensions.get("window").width >= 400
                            ? ScreenHeight / 24
                            : ScreenHeight / 12,
                        paddingTop:
                          Dimensions.get("window").width >= 400 ? 0 : 8,
                      }}
                    >
                      <Input
                        style={{
                          fontSize: Dimensions.get("window").width / 40,
                          textAlign: "center",
                        }}
                      >
                        <InputField
                          value={String(x.ACTUAL_QUANTITY)}
                          padding={2}
                          keyboardType="number-pad"
                          variant="unstyled"
                          onChangeText={(text) =>
                            handleInputChange(text, i, "ACTUAL_QUANTITY")
                          }
                        />
                      </Input>
                    </FormControl>
                    <Text
                      style={{
                        width: (Dimensions.get("window").width * 2) / 4,
                        borderWidth: 1,
                        borderTopWidth: 0,
                        textAlign: "center",
                        fontSize: Dimensions.get("window").width / 40,
                        height:
                          Dimensions.get("window").width >= 400
                            ? ScreenHeight / 24
                            : ScreenHeight / 12,
                        paddingTop: 12,
                      }}
                    >
                      {x.MRN_QUANTITY - x.ACTUAL_QUANTITY}
                    </Text>
                    <FormControl
                      style={{
                        width: (Dimensions.get("window").width * 2) / 4,
                        padding: 2,
                        borderWidth: 1,
                        borderTopWidth: 0,
                        textAlign: "center",
                        fontSize: Dimensions.get("window").width / 40,
                        height:
                          Dimensions.get("window").width >= 400
                            ? ScreenHeight / 24
                            : ScreenHeight / 12,
                        paddingTop:
                          Dimensions.get("window").width >= 400 ? 0 : 8,
                      }}
                    >
                      <Input
                        style={{
                          fontSize: Dimensions.get("window").width / 40,
                          textAlign: "center",
                        }}
                      >
                        <InputField
                          value={String(x.NO_OF_BOXES)}
                          padding={2}
                          variant="unstyled"
                          onChangeText={(text) =>
                            handleInputChange(text, i, "NO_OF_BOXES")
                          }
                        />
                      </Input>
                    </FormControl>
                    <FormControl
                      style={{
                        width: (Dimensions.get("window").width * 2) / 4,
                        padding: 2,
                        borderWidth: 1,
                        borderTopWidth: 0,
                        textAlign: "center",
                        fontSize: Dimensions.get("window").width / 40,
                        height:
                          Dimensions.get("window").width >= 400
                            ? ScreenHeight / 24
                            : ScreenHeight / 12,
                        paddingTop:
                          Dimensions.get("window").width >= 400 ? 0 : 8,
                      }}
                    >
                      <Input
                        style={{
                          fontSize: Dimensions.get("window").width / 40,
                        }}
                      >
                        <InputField
                          value={x.REMARKS}
                          padding={0}
                          variant="unstyled"
                          onChangeText={(text) =>
                            handleInputChange(text, i, "REMARKS")
                          }
                        />
                      </Input>
                    </FormControl>
                  </HStack>
                );
              })}
          </VStack>
        </ScrollView>
        <Center>
          <Button>
            <ButtonText onPress={handleAddNewData}>Save Data</ButtonText>
          </Button>
        </Center>
      </ScrollView>

      <Center>
        {/* <Button shadow={2} colorScheme="danger" >
        Delete Customer
      </Button> */}
        <AlertDialog
          leastDestructiveRef={cancelRef}
          isOpen={isOpen}
          onClose={() => onClose(false)}
        >
          <AlertDialogContent>
            <AlertDialogCloseButton />
            <AlertDialogHeader>Alert</AlertDialogHeader>
            <AlertDialogBody>
              Acknowledgement Quantity is Less than MRN Quantity - Material
              Shortage Exist
            </AlertDialogBody>
            <AlertDialogFooter>
              <ButtonGroup space={2}>
                <Button
                  variant="unstyled"
                  colorScheme="coolGray"
                  onPress={() => onClose(false)}
                  ref={cancelRef}
                >
                  <ButtonText>Cancel</ButtonText>
                </Button>
                <Button colorScheme="danger" onPress={() => onClose(true)}>
                  <ButtonText>Confirm</ButtonText>
                </Button>
              </ButtonGroup>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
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
    </View>
  );
};

export default MRN;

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

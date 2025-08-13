import {
  Alert,
  ImageBackground,
  StatusBar,
  StyleSheet,
  Text,
  View,
  Image,
  BackHandler,
  Keyboard,
  KeyboardAvoidingView,
  Dimensions,
} from "react-native";
import React from "react";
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
//   Select,
// } from "native-base";
import { useLogin } from "./Context/LoginProvider";
// import { Icon } from "react-native-eva-icons";
import axios from "axios";
import IP_CONFIG from "./IP_Config.json";
// import Icon from 'react-native-vector-icons/dist/AntDesign'
// import { Ionicons } from "@expo/vector-icons";
// import { FontAwesome6 } from "@expo/vector-icons";
// import { MaterialIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { VStack } from "./components/ui/vstack";
import { Heading } from "./components/ui/heading";
import {
  FormControl,
  FormControlError,
  FormControlErrorText,
  FormControlLabel,
  FormControlLabelText,
} from "./components/ui/form-control";
import { Input, InputField } from "./components/ui/input";
import { Pressable } from "./components/ui/pressable";
import { HStack } from "./components/ui/hstack";
import { Button } from "./components/ui/button";
import { Modal } from "./components/ui/modal";
import { Center } from "./components/ui/center";

const LoginScreen = () => {
  const [username, setUsername] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [serverIp, setServerIp] = React.useState("");
  const [port, setPort] = React.useState("");
  const [show, setShow] = React.useState(false);
  const [openModal, setOpenModal] = React.useState(false);
  const [usernameError, setusernameError] = React.useState(false);
  const [passwordError, setpasswordError] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [server, setServer] = React.useState("");
  const [newState, setNewState] = React.useState("");
  const screenWidth = Dimensions.get("screen").width;
  const screenHeight = Dimensions.get("screen").height;

  //const toast = useToast();
  const { setIsLoggedIn } = useLogin();
  // const login = () => {
  //   setIsLoggedIn(true);
  // };
  const closeModal = () => {
    setOpenModal(false);
  };

  /*
      const storeSecondLocation = async (value) => {
      try {
        await AsyncStorage.setItem("@Secondlocation", value);
      } catch (e) {
        // saving error
        console.log("error accquired camera", e);
      }
    };
  
  
        (async () => {
        try {
          const value = await AsyncStorage.getItem("@loginlocation");
          if (value !== null) {
            console.log("value of location", value);
            setLocation(value);
          }
        } catch (e) {
          console.log("Error", e);
        }
      })();
    */

  const storeLoginData = async (value) => {
    try {
      await AsyncStorage.setItem("@loginDetails", value);
    } catch (e) {
      // saving error
      console.log("error accuired saving logindetails", e);
    }
  };

  const storeServer = async (value) => {
    try {
      await AsyncStorage.setItem("@server", value);
    } catch (e) {
      // saving error
      console.log("error accuired saving server", e);
    }
  };

  const login = () => {
  // setIsLoggedIn(true);
    console.log("Username", username);
    console.log("Password", password);
    if (username == "" && password == "") {
      setusernameError(true);
      setpasswordError(true);
    } else if (username == "") {
      setusernameError(true);
    } else if (password == "") {
      setpasswordError(true);
    } else {
      // setLoading(true);
      axios
        .post(`${IP_CONFIG.local}/api/userLogin`, {
          username: username,
          password: password,
        })
        .then((res) => {
          console.log("Response in user login", res.data.not_a_user);

          if (res.data.not_a_user == true) {
            setIsLoggedIn(false);
            Alert.alert(
              "Unauthorized User",
              "Please Provide Proper Credentials"
            );
            setLoading(false);
          } else {
            const y = JSON.stringify(res.data);
            storeLoginData(y);
            setIsLoggedIn(true);
            setLoading(false);
            Alert.alert(
              "Success",
              `Login Successfull \n Connected Server is : EKL_PROD`
            );
          }
        })
        .catch((err) => {
          console.log("Error in user login", err);
          setLoading(false);
          Alert.alert("Error", "Network Error Please Contact Admin");
        });
    }
  };

  // const ServerConfigure = () => {
  //   if (server == "") {
  //     Alert.alert("Error", "Please Enter Proper Credentials");
  //   } else {
  //     setLoading(true);
  //     axios
  //       .post(`${IP_CONFIG.local}/api/serverConfiguration`, {
  //         server: server,
  //       })
  //       .then((res) => {
  //         console.log("Response for Server", res);
  //         if (res.data.isData == true) {
  //           Alert.alert("Sucess", res.data.message);
  //           console.log("FFFFFF",res.data.message.split(" "))
  //           storeServer(res.data.message.split(" ")[0])
  //           setLoading(false);
  //           setOpenModal(false);
  //         } else if (res.data.isData == false) {
  //           Alert.alert("Error", res.data.message);
  //           setLoading(false);
  //           // setOpenModal(false);
  //         }
  //       })
  //       .catch((err) => {
  //         console.log("Error in Server", err);
  //         setLoading(false);
  //         Alert.alert(
  //           "Error",
  //           "Server Configuration Failed Due to Network Error"
  //         );
  //       });
  //   }
  // };

  return (
    <View
      style={{
        width: "100%",
        height: "100%",
      }}
    >
      <StatusBar backgroundColor="#fff" />
      <ImageBackground
        source={require("./assets/login-bg.png")}
        resizeMode="cover"
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Center height="40%" width="100%">
          <VStack space="4xl">
            <Center>
              <Heading size="2xl">LOGIN</Heading>
            </Center>
            <FormControl w="100%" isInvalid={usernameError}>
              <FormControlLabel>
                <FormControlLabelText>Username</FormControlLabelText>
              </FormControlLabel>
              <Input width={screenWidth - 100} variant="outline">
                <InputField
                  value={username}
                  onChangeText={(e) => setUsername(e)}
                  placeholder="Username"
                />
              </Input>
              <FormControlError>
                <FormControlErrorText>
                  Please enter Username
                </FormControlErrorText>
              </FormControlError>
            </FormControl>
            <FormControl width="100%" isInvalid={passwordError}>
              <FormControlLabel>
                <FormControlLabelText>Password</FormControlLabelText>
              </FormControlLabel>
              <Input width={screenWidth - 100} variant="outline">
                <InputField
                  type="password"
                  placeholder="password"
                  onChangeText={(e) => setPassword(e)}
                  value={password}
                />
              </Input>
              {/* <FormControl.ErrorMessage
              // leftIcon={<WarningOutlineIcon size="xs" />}
              >
                Please enter password
              </FormControl.ErrorMessage> */}
              <FormControlError>
                <FormControlErrorText>
                  Please enter password
                </FormControlErrorText>
              </FormControlError>
            </FormControl>
            <HStack
              style={{
                display: "flex",
                justifyContent: "space-evenly",
              }}
            >
              <Button
                // rightIcon={
                //   <Icon
                //     name="arrow-circle-right-outline"
                //     width={24}
                //     height={24}
                //     fill="#fff"
                //   />
                // }
                backgroundColor="blue.700"
                borderRadius={8}
                onPress={login}
              >
                <Text
                  style={{
                    fontWeight: "800",
                    color: "#fff",
                    fontSize: 18,
                  }}
                >
                  Login
                </Text>
              </Button>
              <Button
                // rightIcon={
                //   <Icon name="lock" width={24} height={24} fill="#fff" />
                // }
                backgroundColor="black"
                borderRadius={8}
                // onPress={login}
                onPress={() => BackHandler.exitApp()}
                w="45%"
              >
                <Text
                  style={{
                    fontWeight: "800",
                    color: "#fff",
                    fontSize: 18,
                  }}
                >
                  Exit App
                </Text>
              </Button>
            </HStack>

            {/*<Button
              backgroundColor="red.700"
              borderRadius={8}
              onPress={() => {
                setOpenModal(true);
              }}
              width="100%"
            >
              <Text
                style={{
                  fontWeight: "800",
                  color: "#fff",
                  fontSize: 18,
                }}
              >
                Server Configuration
              </Text>
            </Button> */}
          </VStack>
        </Center>
      </ImageBackground>
    </View>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({});

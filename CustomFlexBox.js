import { StyleSheet, Text, View } from "react-native";
import React from "react";

const CustomFlexBox = (props) => {
  return (
    <View
      style={{
        display: "flex",
        width: "100%",
        justifyContent: 'space-evenly',
        flexDirection: "row",
        gap:10
      }}
    >
        {props.childs}
    </View>
  );
};

export default CustomFlexBox;

const styles = StyleSheet.create({});

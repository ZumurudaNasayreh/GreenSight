import React from "react";
import { TouchableOpacity, Text } from "react-native";
import DropDownPicker from "react-native-dropdown-picker";
import { Ionicons } from "@expo/vector-icons";

export default function DropList({
  items,
  value,
  setValue,
  open,
  setOpen,
  theme,
  Colors,
}) {
  return (
    <DropDownPicker
      open={open}
      value={value}
      items={items}
      setOpen={setOpen}
      setValue={setValue}
      setItems={() => {}}
      style={{
        backgroundColor: theme.inputBackgroundColor,
        borderColor: theme.outlineColor,
      }}
      dropDownContainerStyle={{
        backgroundColor: theme.inputBackgroundColor,
        borderColor: theme.outlineColor,
      }}
      labelStyle={{
        fontSize: 18,
        color: theme.primaryColor,
        fontWeight: "bold",
      }}
      ArrowDownIconComponent={() => (
        <Ionicons name="chevron-down" size={22} color={theme.textColor} />
      )}
      ArrowUpIconComponent={() => (
        <Ionicons name="chevron-up" size={22} color={theme.textColor} />
      )}
      listMode="SCROLLVIEW"
      renderListItem={(props) => {
        const isLast = props.item.value === items[items.length - 1].value;

        return (
          <TouchableOpacity
            activeOpacity={1}
            onPress={() => {
              setValue(props.item.value);
              setOpen(false);
            }}
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingVertical: 14,
              paddingHorizontal: 12,
              backgroundColor: props.isSelected
                ? Colors.primaryColor
                : theme.inputBackgroundColor,
              borderBottomWidth: isLast ? 0 : 1,
              borderColor: "transparent",
              paddingLeft: 19,
            }}
          >
            <Text
              style={{
                fontSize: 18,
                color: props.isSelected ? "white" : theme.primaryColor,
                fontWeight: props.isSelected ? "bold" : "400",
              }}
            >
              {props.label}
            </Text>

            {props.isSelected && (
              <Text
                style={{
                  fontSize: 18,
                  color: "black",
                  fontWeight: "bold",
                }}
              >
                ✔
              </Text>
            )}
          </TouchableOpacity>
        );
      }}
    />
  );
}

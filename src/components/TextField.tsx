import { Notice } from "@/components/Notice";
import { Text, TextInput } from "@/components/Typography";
import { TEXT_INPUT_PROPERTIES } from "@/theme/properties";
import { useImperativeHandle, useRef, useState, type ComponentRef, type Ref } from "react";
import { View, type TextInputProps } from "react-native";
type Props = TextInputProps & {
  label: string;
  error?: string;
  optional?: boolean;
  inputRef?: Ref<ComponentRef<typeof TextInput>>;
};
export function TextField({
  label,
  error,
  optional,
  inputRef,
  ...props
}: Props) {
  const [focused, setFocused] = useState(false);
  const internalRef = useRef<ComponentRef<typeof TextInput>>(null);
  useImperativeHandle(inputRef, () => internalRef.current!, []);
  return (
    <View className="gap-2">
      <View className="flex-row items-center justify-between">
        <Text disabled={props.editable === false} className="text-sm font-medium text-secondary disabled:text-slate-400" onPress={() => internalRef.current?.focus()}>{label}</Text>
        {optional && <Text className="text-xs text-slate-500">Optional</Text>}
      </View>
      <TextInput
        {...props}
        autoFocus={props.autoFocus}
        ref={internalRef}
        accessibilityLabel={label}
        placeholderTextColor={TEXT_INPUT_PROPERTIES.placeholderTextColor}
        selectionColor={TEXT_INPUT_PROPERTIES.selectionColor}
        onFocus={(event) => {
          setFocused(true);
          props.onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          props.onBlur?.(event);
        }}
        className={`min-h-14 rounded-2xl border bg-slate-50 px-4 py-4 text-base text-secondary ${error ? "border-red-500" : focused ? "border-primary" : "border-slate-200"}`}
      />
      {error ? <Notice variant="error" message={error} /> : null}
    </View>
  );
}

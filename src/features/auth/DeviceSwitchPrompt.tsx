import { Button, Notice, Text } from "@/components";
import colors from "@/theme/colors";
import { Smartphone } from "lucide-react-native";
import { Modal, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Props = {
  visible: boolean;
  pending: boolean;
  error: string;
  onCancel: () => void;
  onConfirm: () => void;
};

export function DeviceSwitchPrompt({ visible, pending, error, onCancel, onConfirm }: Props) {
  const insets = useSafeAreaInsets();
  const cancel = () => { if (!pending) onCancel(); };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={cancel}>
      <View className="flex-1 justify-end bg-black/40">
        <Pressable className="flex-1" accessibilityRole="button" accessibilityLabel="Close device switch prompt" disabled={pending} onPress={cancel} />
        <View accessibilityViewIsModal className="rounded-t-3xl bg-white px-6 pt-6" style={{ paddingBottom: Math.max(insets.bottom, 24) }}>
          <View className="mb-5 h-14 w-14 items-center justify-center rounded-2xl bg-blue-50">
            <Smartphone accessible={false} size={27} color={colors.primary.DEFAULT} />
          </View>
          <Text accessibilityRole="header" className="text-xl font-bold text-secondary">Continue on this device?</Text>
          <Text className="mt-3 text-base leading-6 text-slate-600">
            You&apos;re signed in on another device. If you continue here, you&apos;ll be signed out there.
          </Text>
          {error ? <View className="mt-4"><Notice variant="error" message={error} /></View> : null}
          <View className="mt-6 gap-3">
            <Button label={pending ? "Please wait…" : "Continue on this device"} loading={pending} onPress={onConfirm} />
            <Button label="Cancel" secondary disabled={pending} onPress={cancel} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

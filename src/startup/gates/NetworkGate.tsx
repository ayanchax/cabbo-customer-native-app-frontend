import { OfflineState } from "@/components";
import { useQueryClient } from "@tanstack/react-query";
import { addNetworkStateListener, getNetworkStateAsync, type NetworkState } from "expo-network";
import { useEffect, useRef, useState, type PropsWithChildren } from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const UNKNOWN_STATE_GRACE_MS = 3000; // 3s

export function NetworkGate({ children, onOffline }: PropsWithChildren<{ onOffline: () => void }>) {
  const [offline, setOffline] = useState(false);
  const [started, setStarted] = useState(false);
  const startedRef = useRef(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    let mounted = true;
    let observedChange = false;
    let wasOffline = false;
    const timer = setTimeout(() => {
      // An unavailable or unknown network state must not block startup forever.
      startedRef.current = true;
      setStarted(true);
    }, UNKNOWN_STATE_GRACE_MS);

    const applyNetworkState = (network: NetworkState) => {
      if (!mounted) return;
      const known = network.isConnected !== undefined || network.isInternetReachable !== undefined;
      if (!known) return;
      clearTimeout(timer);
      const disconnected = network.isConnected === false || network.isInternetReachable === false;
      setOffline(disconnected);
      if (disconnected) {
        wasOffline = true;
        onOffline();
        return;
      }
      if (wasOffline && startedRef.current) {
        // Retry failed active reads without disturbing screens backed by successful data.
        void queryClient.refetchQueries({ type: "active", predicate: (query) => query.state.status === "error" });
      }
      wasOffline = false;
      startedRef.current = true;
      setStarted(true);
    };

    const subscription = addNetworkStateListener((network) => {
      observedChange = true;
      applyNetworkState(network);
    });
    void getNetworkStateAsync().then((network) => {
      if (!observedChange) applyNetworkState(network);
    }).catch(() => {});

    return () => {
      mounted = false;
      clearTimeout(timer);
      subscription.remove();
    };
  }, [onOffline, queryClient]);

  return (
    <View className="flex-1">
      {started && (
        <View className="flex-1" pointerEvents={offline ? "none" : "auto"} accessibilityElementsHidden={offline} importantForAccessibility={offline ? "no-hide-descendants" : "auto"}>
          {children}
        </View>
      )}
      {offline && <SafeAreaView className="absolute inset-0 z-50 bg-white"><OfflineState /></SafeAreaView>}
    </View>
  );
}

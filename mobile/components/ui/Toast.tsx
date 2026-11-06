import React, { createContext, useContext, useState, useCallback, useRef } from "react";
import { View, Text, StyleSheet, Animated, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FontAwesome5, Ionicons } from "@expo/vector-icons";

type ToastType = "success" | "error" | "info";

export type ToastPayload = string | { message?: string; title?: string; type?: ToastType };

interface ToastContextValue {
  showToast: (messageOrPayload: ToastPayload, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(-16)).current;

  const showToast = useCallback((messageOrPayload: ToastPayload, type: ToastType = "success") => {
    let resolvedMessage = "";
    let resolvedType: ToastType = type;

    if (typeof messageOrPayload === "string") {
      resolvedMessage = messageOrPayload;
      resolvedType = type;
    } else if (messageOrPayload && typeof messageOrPayload === "object") {
      resolvedMessage = messageOrPayload.message || messageOrPayload.title || "";
      if (messageOrPayload.title && messageOrPayload.message && messageOrPayload.title !== messageOrPayload.message) {
        resolvedMessage = `${messageOrPayload.title} • ${messageOrPayload.message}`;
      }
      resolvedType = messageOrPayload.type || type;
    }

    setToast({ message: resolvedMessage, type: resolvedType });
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 250,
        useNativeDriver: Platform.OS !== "web",
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 250,
        useNativeDriver: Platform.OS !== "web",
      }),
    ]).start();

    setTimeout(() => {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 0,
          duration: 220,
          useNativeDriver: Platform.OS !== "web",
        }),
        Animated.timing(translateY, {
          toValue: -16,
          duration: 220,
          useNativeDriver: Platform.OS !== "web",
        }),
      ]).start(() => {
        setToast(null);
      });
    }, 3200);
  }, [opacity, translateY]);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast ? (
        <Animated.View
          style={[
            styles.wrapper,
            { top: Math.max(insets.top + 16, 24), opacity, transform: [{ translateY }] },
            Platform.OS === "web" ? ({ pointerEvents: "none" } as any) : null,
          ]}
          pointerEvents={Platform.OS !== "web" ? "none" : undefined}
        >
          <View style={styles.toastCard}>
            <View
              style={[
                styles.iconCircle,
                toast.type === "success" && styles.iconCircleSuccess,
                toast.type === "error" && styles.iconCircleError,
                toast.type === "info" && styles.iconCircleInfo,
              ]}
            >
              {toast.type === "success" && (
                <FontAwesome5 name="check" size={11} color="#FFFFFF" />
              )}
              {toast.type === "error" && (
                <Ionicons name="alert" size={12} color="#FFFFFF" />
              )}
              {toast.type === "info" && (
                <Ionicons name="information" size={13} color="#FFFFFF" />
              )}
            </View>
            <Text style={styles.toastText} numberOfLines={2}>
              {toast.message}
            </Text>
          </View>
        </Animated.View>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return ctx;
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    left: 16,
    right: 16,
    alignItems: "center",
    zIndex: 99999,
  },
  toastCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    ...(Platform.OS === "web"
      ? ({ boxShadow: "0px 4px 16px rgba(0, 0, 0, 0.12)" } as any)
      : {
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.12,
          shadowRadius: 16,
          elevation: 8,
        }),
    maxWidth: 480,
    gap: 10,
  },
  iconCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  iconCircleSuccess: {
    backgroundColor: "#22C55E",
  },
  iconCircleError: {
    backgroundColor: "#EF4444",
  },
  iconCircleInfo: {
    backgroundColor: "#2563EB",
  },
  toastText: {
    color: "#0F172A",
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: -0.1,
  },
});

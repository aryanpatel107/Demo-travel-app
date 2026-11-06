import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBrandConfig } from "@/contexts/BrandConfigContext";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/components/ui/Toast";
import { loginApi, checkEmailApi } from "@/lib/apiClient";
import BrandLogo from "@/components/BrandLogo";

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ returnUrl?: string }>();
  const returnUrl = params.returnUrl;

  const { branding, brandKey } = useBrandConfig();
  const { login, isAuthenticated, user, logout } = useAuth();
  const { showToast } = useToast();

  // Multi-step: "email" -> "password"
  const [step, setStep] = useState<"email" | "password">("email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [userFoundName, setUserFoundName] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userNotFound, setUserNotFound] = useState(false);

  const primaryColor = branding.primaryColor || "#2882c5";
  const brandName = branding.name || "Travel App";

  // STEP 1: Continue with email
  async function handleEmailContinue() {
    setError(null);
    setUserNotFound(false);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError("Please enter your email address.");
      return;
    }

    setLoading(true);
    try {
      const result = await checkEmailApi(trimmedEmail, brandKey);
      if (result.exists) {
        setUserFoundName(result.name || null);
        setStep("password");
      } else {
        setUserNotFound(true);
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        if (/failed to fetch|network request failed|networkerror|econnrefused/i.test(err.message)) {
          setError("Unable to connect to server. Please check your connection.");
        } else {
          setError(err.message);
        }
      } else {
        setError("Unable to verify email. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  // STEP 2: Password Submit & Login
  async function handlePasswordSubmit() {
    setError(null);

    const trimmedEmail = email.trim();
    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setLoading(true);
    try {
      const authUser = await loginApi({ email: trimmedEmail, password }, brandKey);
      await login(authUser);
      showToast(`Welcome back, ${authUser.name || "Traveler"}!`, "success");

      if (returnUrl) {
        router.replace(decodeURIComponent(returnUrl) as never);
      } else if (router.canGoBack()) {
        router.back();
      } else {
        router.replace("/" as never);
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        if (/failed to fetch|network request failed|networkerror|econnrefused/i.test(err.message)) {
          setError("Unable to connect to the backend server. Please verify your connection.");
        } else {
          setError(err.message);
        }
      } else {
        setError("Invalid email or password. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  // If already logged in on this brand, show active session
  if (isAuthenticated && user) {
    const firstName = user.name?.trim() ? user.name.trim().split(" ")[0] : "Traveler";
    return (
      <ScrollView
        contentContainerStyle={[
          styles.container,
          {
            paddingTop: Math.max(insets.top, 24) + 20,
            paddingBottom: Math.max(insets.bottom, 24) + 20,
          },
        ]}
      >
        <View style={styles.card}>
          <Text style={styles.brandSubtitle}>Active Session</Text>
          <Text style={styles.cardTitle}>{brandName}</Text>

          <View style={styles.profileBox}>
            <Text style={styles.profileLabel}>Signed in as:</Text>
            <Text style={styles.profileName}>Hi, {firstName}</Text>
            <Text style={styles.profileEmail}>{user.email}</Text>
          </View>

          <Pressable
            onPress={() => void logout()}
            style={[styles.primaryBtn, { backgroundColor: "#EF4444", marginTop: 12 }]}
          >
            <Text style={styles.primaryBtnText}>Log Out from {brandName}</Text>
          </Pressable>

          <Pressable
            onPress={() => router.replace("/" as never)}
            style={[styles.secondaryBtn, { marginTop: 12 }]}
          >
            <Text style={styles.secondaryBtnText}>Back to Home</Text>
          </Pressable>
        </View>
      </ScrollView>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.keyboardContainer}
    >
      <ScrollView
        contentContainerStyle={[
          styles.container,
          {
            paddingTop: Math.max(insets.top, 24) + 16,
            paddingBottom: Math.max(insets.bottom, 24) + 20,
          },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          {/* Brand Logo & Centered Header matching screenshot */}
          <View style={styles.brandHeader}>
            <BrandLogo
              logoUrl={branding.logoUrl}
              brandName={brandName}
              brandKey={brandKey}
              primaryColor={primaryColor}
              secondaryColor={branding.secondaryColor}
              height={38}
              width={140}
              showTextFallback={false}
              style={{ marginBottom: 12 }}
            />
            <Text style={styles.welcomeHeading}>Welcome Back</Text>
            <Text style={styles.welcomeSubtitle}>Sign in to continue to your account</Text>
          </View>

          {/* Error Banner */}
          {error ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={18} color="#DC2626" style={{ marginRight: 6 }} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {/* User Not Found Banner on Step 1 */}
          {userNotFound && step === "email" ? (
            <View style={styles.notFoundBox}>
              <Text style={styles.notFoundTitle}>
                No account found with <Text style={{ fontWeight: "700" }}>{email}</Text>
              </Text>
              <Pressable
                onPress={() =>
                  router.push({
                    pathname: "/register",
                    params: { email: email.trim(), returnUrl },
                  } as never)
                }
                style={[styles.createAccountQuickBtn, { backgroundColor: primaryColor }]}
              >
                <Text style={styles.createAccountQuickText}>Create an account</Text>
                <Ionicons name="arrow-forward" size={14} color="#FFFFFF" />
              </Pressable>
            </View>
          ) : null}

          {/* STEP 1: Email Address */}
          {step === "email" ? (
            <View style={styles.form}>
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Email Address</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons
                    name="mail-outline"
                    size={20}
                    color="#94A3B8"
                    style={styles.inputIcon}
                  />
                  <TextInput
                    value={email}
                    onChangeText={(val) => {
                      setEmail(val);
                      if (error) setError(null);
                      if (userNotFound) setUserNotFound(false);
                    }}
                    placeholder="name@example.com"
                    placeholderTextColor="#94A3B8"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    style={styles.textInputWithIcon}
                  />
                </View>
              </View>

              <Pressable
                onPress={handleEmailContinue}
                disabled={loading}
                style={[
                  styles.primaryBtn,
                  { backgroundColor: primaryColor },
                  loading && styles.btnDisabled,
                ]}
              >
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <View style={styles.btnRow}>
                    <Text style={styles.primaryBtnText}>Continue</Text>
                    <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
                  </View>
                )}
              </Pressable>
            </View>
          ) : null}

          {/* STEP 2: Password */}
          {step === "password" ? (
            <View style={styles.form}>
              {/* User Email Chip with Change button */}
              <View style={styles.emailChip}>
                <View style={styles.emailChipInfo}>
                  <View style={[styles.avatarCircle, { backgroundColor: `${primaryColor}20` }]}>
                    <Ionicons name="person" size={14} color={primaryColor} />
                  </View>
                  <View style={{ flexShrink: 1 }}>
                    {userFoundName ? (
                      <Text style={styles.chipName} numberOfLines={1}>
                        Hi, {userFoundName.split(" ")[0]}
                      </Text>
                    ) : null}
                    <Text style={styles.chipEmail} numberOfLines={1}>
                      {email}
                    </Text>
                  </View>
                </View>
                <Pressable
                  onPress={() => {
                    setStep("email");
                    setPassword("");
                    setError(null);
                  }}
                  style={styles.changeBtn}
                >
                  <Text style={[styles.changeBtnText, { color: primaryColor }]}>Change</Text>
                </Pressable>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Password</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons
                    name="lock-closed-outline"
                    size={20}
                    color="#94A3B8"
                    style={styles.inputIcon}
                  />
                  <TextInput
                    value={password}
                    onChangeText={(val) => {
                      setPassword(val);
                      if (error) setError(null);
                    }}
                    placeholder="Enter your password"
                    placeholderTextColor="#94A3B8"
                    secureTextEntry={!showPassword}
                    autoFocus
                    style={styles.textInputWithIcon}
                  />
                  <Pressable
                    onPress={() => setShowPassword((prev) => !prev)}
                    style={styles.eyeBtn}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Ionicons
                      name={showPassword ? "eye-off-outline" : "eye-outline"}
                      size={20}
                      color="#64748B"
                    />
                  </Pressable>
                </View>
              </View>

              <Pressable
                onPress={handlePasswordSubmit}
                disabled={loading}
                style={[
                  styles.primaryBtn,
                  { backgroundColor: primaryColor },
                  loading && styles.btnDisabled,
                ]}
              >
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <View style={styles.btnRow}>
                    <Text style={styles.primaryBtnText}>Sign In</Text>
                    <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
                  </View>
                )}
              </Pressable>
            </View>
          ) : null}

          {/* Link to Register */}
          <View style={styles.switchRow}>
            <Text style={styles.switchText}>New user? </Text>
            <Pressable
              onPress={() =>
                router.push({
                  pathname: "/register",
                  params: { email: email.trim(), returnUrl },
                } as never)
              }
            >
              <Text
                style={[
                  styles.switchLink,
                  { color: primaryColor, textDecorationColor: primaryColor },
                ]}
              >
                Create an account
              </Text>
            </Pressable>
          </View>

          <Pressable
            onPress={() => {
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace("/" as never);
              }
            }}
            style={styles.cancelBtn}
          >
            <Text style={styles.cancelBtnText}>Back to Home</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardContainer: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  container: {
    padding: 20,
    paddingTop: 36,
    paddingBottom: 40,
    alignItems: "center",
  },
  card: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  brandHeader: {
    alignItems: "center",
    marginBottom: 24,
  },
  welcomeHeading: {
    fontSize: 26,
    fontWeight: "800",
    color: "#0F172A",
    textAlign: "center",
    marginBottom: 6,
  },
  welcomeSubtitle: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
  },
  brandSubtitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#64748B",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0F172A",
    marginTop: 4,
  },
  profileBox: {
    backgroundColor: "#F1F5F9",
    borderRadius: 16,
    padding: 16,
    marginVertical: 16,
  },
  profileLabel: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  profileName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
    marginTop: 4,
  },
  profileEmail: {
    fontSize: 14,
    color: "#475569",
    marginTop: 2,
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FCA5A5",
    borderRadius: 14,
    padding: 12,
    marginBottom: 16,
  },
  errorText: {
    flex: 1,
    color: "#DC2626",
    fontSize: 13,
    fontWeight: "600",
  },
  notFoundBox: {
    backgroundColor: "#FFFBEB",
    borderWidth: 1,
    borderColor: "#FDE68A",
    borderRadius: 14,
    padding: 14,
    marginBottom: 18,
  },
  notFoundTitle: {
    fontSize: 13,
    color: "#92400E",
    marginBottom: 10,
  },
  createAccountQuickBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
  },
  createAccountQuickText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  form: {
    gap: 16,
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: "#334155",
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 52,
  },
  inputIcon: {
    marginRight: 8,
  },
  textInputWithIcon: {
    flex: 1,
    height: "100%",
    fontSize: 15,
    color: "#0F172A",
  },
  eyeBtn: {
    padding: 6,
  },
  emailChip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F1F5F9",
    borderRadius: 14,
    padding: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  emailChipInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  avatarCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  chipName: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0F172A",
  },
  chipEmail: {
    fontSize: 12,
    color: "#64748B",
  },
  changeBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  changeBtnText: {
    fontSize: 12,
    fontWeight: "700",
  },
  primaryBtn: {
    height: 50,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
  },
  btnRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  btnDisabled: {
    opacity: 0.6,
  },
  primaryBtnText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
  secondaryBtn: {
    height: 48,
    borderRadius: 12,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryBtnText: {
    color: "#475569",
    fontSize: 14,
    fontWeight: "600",
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 24,
  },
  switchText: {
    fontSize: 13,
    color: "#64748B",
  },
  switchLink: {
    fontSize: 13,
    fontWeight: "700",
    textDecorationLine: "underline",
  },
  cancelBtn: {
    alignItems: "center",
    paddingVertical: 12,
    marginTop: 4,
  },
  cancelBtnText: {
    fontSize: 13,
    color: "#94A3B8",
    fontWeight: "500",
  },
});

import React from "react";
import { View, StyleSheet } from "react-native";
import BrandHero from "@/components/brand/BrandHero";
import BrandDestinations from "@/components/brand/BrandDestinations";
import WhyWanderly from "@/components/WhyWanderly";

export default function WanderlyHome() {
  return (
    <View style={styles.container}>
      <BrandHero />
      <WhyWanderly />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

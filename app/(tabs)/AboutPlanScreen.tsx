import React, { useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  ScrollView,
  Dimensions,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import {
  useFonts,
  Figtree_400Regular,
  Figtree_700Bold,
} from "@expo-google-fonts/figtree";
import Footer from "./Include/footer";
import StickyHeader from './Include/stickyHeader';
import { useNavigation } from "@react-navigation/native";

const { width } = Dimensions.get("window");

export default function AboutPlanScreen() {
  const navigation = useNavigation();
  const scrollY = useRef(new Animated.Value(0)).current;
  const [fontsLoaded] = useFonts({
    Figtree_400Regular,
    Figtree_700Bold,
  });

  if (!fontsLoaded) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#00C3FF" />
      </View>
    );
  }

  const fadeIn = scrollY.interpolate({
    inputRange: [0, 100],
    outputRange: [1, 1],
    extrapolate: "clamp",
  });

  return (
    <LinearGradient colors={["#000428", "#004e92"]} style={styles.container}>
      <StickyHeader scrollY={scrollY}/>
      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
      >
        {/* <Header /> */}

        <Animated.View style={[styles.section, { opacity: fadeIn }]}>
          <Text style={styles.title}>Our Investment Plans</Text>
          <Text style={styles.subtitle}>
            Choose the plan that fits your financial journey — steady growth or
            higher profit potential.
          </Text>

          {/* BEGINNER PLAN */}
          <View style={styles.planBox}>
            <Text style={styles.planHeader}>BEGINNER PLAN</Text>
            <Text style={styles.planDesc}>
              Start small and grow your wealth gradually with a stable monthly
              income. Perfect for new investors seeking low-risk consistent
              returns.
            </Text>

            <View style={styles.table}>
              <View style={styles.tableHeader}>
                <Text style={styles.th}>Month</Text>
                <Text style={styles.th}>Amount</Text>
                <Text style={styles.th}>Monthly Profit</Text>
                <Text style={styles.th}>Total Profit</Text>
              </View>

              {[
                { amount: "11,000", monthly: "500", total: "6,000" },
                { amount: "15,000", monthly: "1,000", total: "12,000" },
                { amount: "21,000", monthly: "1,500", total: "18,000" },
                { amount: "25,000", monthly: "2,000", total: "24,000" },
              ].map((row, index) => (
                <View key={index} style={styles.tableRow}>
                  <Text style={styles.td}>12</Text>
                  <Text style={styles.td}>{row.amount}</Text>
                  <Text style={styles.td}>{row.monthly}</Text>
                  <Text style={styles.td}>{row.total}</Text>
                </View>
              ))}
            </View>

            <Text style={styles.note}>
              🔒 No withdrawal allowed for the first 6 months, after that you
              can withdraw anytime.
            </Text>
          </View>

          {/* EXPERT PLAN */}
          <View style={styles.planBox}>
            <Text style={styles.planHeader}>EXPERT PLAN</Text>
            <Text style={styles.planDesc}>
              Designed for experienced investors aiming for maximum returns.
              Higher investment amounts give you higher monthly profit
              percentages.
            </Text>

            <View style={styles.table}>
              <View style={styles.tableHeader}>
                <Text style={[styles.th, { flex: 2 }]}>Month</Text>
                <Text style={[styles.th, { flex: 3 }]}>Amount (₹)</Text>
                <Text style={[styles.th, { flex: 3 }]}>Profit %</Text>
              </View>

              {[
                { month: "12", amount: "1L - 5L", profit: "4%" },
                { month: "12", amount: "6L - 10L", profit: "5%" },
                { month: "12", amount: "11L+", profit: "6%" },
              ].map((row, index) => (
                <View key={index} style={styles.tableRow}>
                  <Text style={[styles.td, { flex: 2 }]}>{row.month}</Text>
                  <Text style={[styles.td, { flex: 3 }]}>{row.amount}</Text>
                  <Text style={[styles.td, { flex: 3 }]}>{row.profit}</Text>
                </View>
              ))}
            </View>

            <Text style={styles.note}>
              ⚠️ Withdrawals allowed only after 6 months of plan activation.
            </Text>
          </View>
        </Animated.View>

        {/* ✅ Buttons Section */}
        <View style={styles.buttonWrapper}>
          {/* 🚀 Explore Plan Button */}
          <TouchableOpacity
            style={styles.exploreButton}
            onPress={() => navigation.navigate("ExplorerPlanScreen")}
          >
            <LinearGradient
              colors={["#00C6FF", "#0072FF"]}
              style={styles.exploreGradient}
            >
              <Text style={styles.exploreText}>🚀 Explore Plan</Text>
            </LinearGradient>
          </TouchableOpacity>

          {/* 🌟 Pioneer Plan Button */}
          <TouchableOpacity
            style={styles.exploreButton}
            onPress={() => navigation.navigate("PioneerPlanScreen")}
          >
            <LinearGradient
              colors={["#FFD700", "#FFA500"]}
              style={styles.exploreGradient}
            >
              <Text style={styles.pioneerText}>🌟 Pioneer Plan</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
    style={styles.challengerButton}
    onPress={() => navigation.navigate("challengerPlanScreen")}
  >
    <LinearGradient
      colors={["#FF416C", "#FF4B2B"]}
      style={styles.challengerGradient}
    >
      <Text style={styles.challengerText}>💥 Challenger Plan</Text>
    </LinearGradient>
  </TouchableOpacity>

        </View>

       
      </Animated.ScrollView>
     <Footer />

    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  section: { padding: 20, paddingTop:80 },
  title: {
    fontSize: 26,
    color: "#fff",
    fontFamily: "Figtree_700Bold",
    textAlign: "center",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 14,
    color: "#b0c4de",
    textAlign: "center",
    marginBottom: 25,
  },
  planBox: {
    backgroundColor: "rgba(255,255,255,0.05)",
    padding: 16,
    borderRadius: 16,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  planHeader: {
    fontSize: 20,
    color: "#00FFFF",
    fontFamily: "Figtree_700Bold",
    textAlign: "center",
    marginBottom: 8,
  },
  planDesc: {
    color: "#e0e0e0",
    fontSize: 13,
    textAlign: "center",
    marginBottom: 15,
  },
  table: {
    borderWidth: 1,
    borderColor: "#00BFFF",
    borderRadius: 10,
    overflow: "hidden",
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "rgba(0,191,255,0.3)",
    paddingVertical: 6,
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.1)",
  },
  th: {
    flex: 1,
    color: "#fff",
    fontFamily: "Figtree_700Bold",
    textAlign: "center",
    fontSize: 13,
  },
  td: {
    flex: 1,
    color: "#b0e0e6",
    textAlign: "center",
    fontSize: 12,
  },
  note: {
    fontSize: 12,
    color: "#FFD700",
    fontStyle: "italic",
    textAlign: "center",
    marginTop: 8,
  },
  buttonWrapper: {
    alignItems: "center",
    marginBottom: 40,
  },
  exploreButton: {
    width: "70%",
    borderRadius: 30,
    overflow: "hidden",
    marginTop: 15,
  },
  exploreGradient: {
    paddingVertical: 12,
    borderRadius: 30,
    alignItems: "center",
  },
  exploreText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: "Figtree_700Bold",
  },
  pioneerText:{
    fontSize: 18,
    color: "#333",
    fontFamily: "Figtree_700Bold",
  },
  challengerButton: {
    width: "75%",
    borderRadius: 35,
    overflow: "hidden",
    marginTop: 18,
    shadowColor: "#FF2E63",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.6,
    shadowRadius: 10,
    elevation: 6,
  },
  
  challengerGradient: {
    paddingVertical: 14,
    borderRadius: 35,
    alignItems: "center",
    justifyContent: "center",
  },
  
  challengerText: {
    color: "#fff",
    fontSize: 18,
    fontFamily: "Figtree_700Bold",
    textTransform: "uppercase",
    letterSpacing: 1,
  }
});

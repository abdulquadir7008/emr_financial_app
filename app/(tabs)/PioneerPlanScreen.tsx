import React, { useState,useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  TouchableOpacity,Animated
} from "react-native";
import { TabView, SceneMap, TabBar } from "react-native-tab-view";
import { LinearGradient } from "expo-linear-gradient";
import Header from "./Include/header";
import Footer from "./Include/footer";
import StickyHeader from './Include/stickyHeader';
import { useNavigation } from "@react-navigation/native";

const plans = [
  {
    key: "p1",
    title: "₹6L",
    investment: "₹6,00,000",
    profit: "₹8,52,049",
    months: 14,
    description:
      "Start your Pioneer journey with ₹6,00,000 investment and gain strong monthly returns with steady growth potential.",
  },
  {
    key: "p2",
    title: "₹7L",
    investment: "₹7,00,000",
    profit: "₹993,436",
    months: 14,
    description:
      "Ideal for expanding investors — earn more with consistent 5% monthly growth potential across the year.",
  },
  {
    key: "p3",
    title: "₹8L",
    investment: "₹8,00,000",
    profit: "₹1,136,047",
    months: 14,
    description:
      "A balanced plan for mid-tier investors, combining stability and high potential returns with monthly reinvestment options.",
  },
  {
    key: "p4",
    title: "₹9L",
    investment: "₹9,00,000",
    profit: "₹1,278,068",
    months: 14,
    description:
      "For serious investors aiming for maximum gains through consistent growth and compounded profits.",
  },
  {
    key: "p5",
    title: "₹10L",
    investment: "₹1,000,000",
    profit: "₹1,420,075",
    months: 14,
    description:
      "Top-tier Pioneer plan offering superior returns and premium benefits for long-term wealth creation.",
  },
];

const PlanInfo = ({ plan }) => (
  <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
    <Text style={styles.planTitle}>Pioneer Plan</Text>
    <Text style={styles.subTitle}>Investment: {plan.investment}</Text>
    <Text style={styles.subTitle}>Total Profit: {plan.profit}</Text>
    <Text style={styles.subTitle}>Duration: {plan.months} Months</Text>
    <Text style={styles.description}>{plan.description}</Text>

    <View style={styles.noteBox}>
      <Text style={styles.note}>🚀 High monthly growth potential.</Text>
      <Text style={styles.note}>💰 Withdrawal available every 6 months.</Text>
      <Text style={styles.note}>
        📈 Reinvestment options for higher compounding.
      </Text>
    </View>
  </ScrollView>
);

export default function PioneerPlanScreen() {
  const navigation = useNavigation();
  const [index, setIndex] = useState(0);
  const [routes] = useState(plans.map((p) => ({ key: p.key, title: p.title })));
  const scrollY = useRef(new Animated.Value(0)).current;

  const renderScene = SceneMap(
    Object.fromEntries(plans.map((p) => [p.key, () => <PlanInfo plan={p} />]))
  );

  return (
    <LinearGradient colors={["#000428", "#004e92"]} style={styles.gradient}>
      <StickyHeader scrollY={scrollY}/>
      <Header />

      <View style={styles.tabContainer}>
        <TabView
          navigationState={{ index, routes }}
          renderScene={renderScene}
          onIndexChange={setIndex}
          initialLayout={{ width: Dimensions.get("window").width }}
          renderTabBar={(props) => (
            <TabBar
              {...props}
              indicatorStyle={{ backgroundColor: "#FFD700", height: 3 }}
              style={{ backgroundColor: "rgba(255,255,255,0.1)" }}
              labelStyle={{ color: "#fff", fontWeight: "700" }}
              scrollEnabled
            />
          )}
        />
      </View>

      {/* ✅ Centered Back Button */}
      <View style={styles.backContainer}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.navigate("AboutPlanScreen")}
        >
          <Text style={styles.backText}>← Back to About Plan</Text>
        </TouchableOpacity>
      </View>

      <Footer />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  tabContainer: {
    flex: 1,
    marginBottom: 10,
  },
  content: {
    padding: 16,
  },
  planTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#FFD700",
    marginBottom: 8,
    textAlign: "center",
  },
  subTitle: {
    fontSize: 16,
    color: "#E0FFFF",
    textAlign: "center",
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    color: "#E6E6FA",
    textAlign: "center",
    marginVertical: 10,
  },
  noteBox: {
    marginTop: 15,
    backgroundColor: "rgba(255,255,255,0.1)",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  note: {
    fontSize: 13,
    color: "#FFD700",
    textAlign: "center",
    marginVertical: 3,
  },
  backContainer: {
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 10,
  },
  backButton: {
    backgroundColor: "rgba(255,255,255,0.1)",
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  backText: {
    color: "#00FFFF",
    fontSize: 14,
    fontWeight: "600",
  },
});

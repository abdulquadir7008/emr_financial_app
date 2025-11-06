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
    key: "plan1",
    title: "₹1L",
    investment: "₹1,00,000",
    profit: "₹1,30,227",
    months: 13,
    description:
      "Start with ₹1,00,000 and earn a fixed monthly return of 10% (6% principal + 4% profit). Total profit after 13 months: ₹1,30,227.",
  },
  {
    key: "plan2",
    title: "₹2L",
    investment: "₹2,00,000",
    profit: "₹2,60,453",
    months: 13,
    description:
      "Double your investment potential. With ₹2,00,000 investment, earn ₹2,60,453 total profit after 13 months.",
  },
  {
    key: "plan3",
    title: "₹3L",
    investment: "₹3,00,000",
    profit: "₹3,90,680",
    months: 13,
    description:
      "A smart mid-level plan where ₹3,00,000 grows to ₹3,90,680 in 13 months with stable monthly returns.",
  },
  {
    key: "plan4",
    title: "₹4L",
    investment: "₹4,00,000",
    profit: "₹5,20,909",
    months: 13,
    description:
      "Ideal for consistent growth seekers. ₹4,00,000 investment provides ₹5,20,909 total profit after 13 months.",
  },
  {
    key: "plan5",
    title: "₹5L",
    investment: "₹5,00,000",
    profit: "₹6,51,000",
    months: 13,
    description:
      "Premium plan designed for higher returns. ₹5,00,000 earns ₹6,51,000 profit after 13 months.",
  },
];

const PlanInfo = ({ plan }) => (
  <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
    <Text style={styles.planTitle}>Explorer Plan</Text>
    <Text style={styles.subTitle}>Investment: {plan.investment}</Text>
    <Text style={styles.subTitle}>Total Profit: {plan.profit}</Text>
    <Text style={styles.subTitle}>Duration: {plan.months} Months</Text>
    <Text style={styles.description}>{plan.description}</Text>

    <View style={styles.noteBox}>
      <Text style={styles.note}>🔒 No withdrawal for the first 6 months.</Text>
      <Text style={styles.note}>
        💰 After 6 months, withdrawal or reinvestment allowed.
      </Text>
      <Text style={styles.note}>
        📈 Monthly Growth: 6% Principal + 4% Profit
      </Text>
    </View>
  </ScrollView>
);

export default function ExplorerPlanScreen() {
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
      <View style={styles.backContainer}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.navigate("AboutPlanScreen")} // 👈 navigate back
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
  backContainer: {
    alignItems: "center", // ✅ Centers button horizontally
    paddingVertical: 15,
  },
  backButton: {
    backgroundColor: "rgba(255,255,255,0.1)",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  backText: {
    color: "#00FFFF",
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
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
});

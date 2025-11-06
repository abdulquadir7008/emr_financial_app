import React, { useEffect, useState,useRef } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, FlatList,Animated } from 'react-native';
import { useRoute } from '@react-navigation/native';
import Footer from './Include/footer';
import Header from './Include/header';
import StickyHeader from './Include/stickyHeader';

export default function MonthlyIncomeScreen() {
  const route = useRoute();
  const { userId, investmentId } = route.params;
  const [monthlyData, setMonthlyData] = useState([]);
  const [loading, setLoading] = useState(true);
  const scrollY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fetch(`https://www.emrfinancial.in/api/biginner_plan.php?action=get_monthly_income&user_id=${userId}&investment_id=${investmentId}`)
      .then(res => res.json())
      .then(data => {
        if (data.success) setMonthlyData(data.data);
      })
      .catch(err => console.error('Error fetching monthly income:', err))
      .finally(() => setLoading(false));
  }, [userId, investmentId]);

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.month}>{item.month_year}</Text>
      <Text style={styles.text}>Plan: {item.plan_type}</Text>
      <Text style={styles.text}>Income: ₹{item.income_amount}</Text>
      <Text style={styles.date}>Recorded on: {item.recorded_on}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <StickyHeader scrollY={scrollY}/>
      <Header />
      <Text style={styles.header}>Monthly Income</Text>

      {loading ? (
        <ActivityIndicator color="#0078DD" size="large" />
      ) : (
        <FlatList
          data={monthlyData}
          keyExtractor={(item, index) => index.toString()}
          renderItem={renderItem}
          ListEmptyComponent={
            <Text style={{ textAlign: 'center', color: '#888', marginTop: 20 }}>
              No records found
            </Text>
          }
          contentContainerStyle={{ paddingBottom: 80 }}
        />
      )}

      <Footer />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D1B24'},
  header: { color: '#fff', marginTop:20, fontSize: 18, fontWeight: 'bold', marginBottom: 15, textAlign: 'center' },
  card: {
    backgroundColor: '#141A21',
    padding: 15,
    marginVertical: 5,
    borderRadius: 10,
  },
  month: { color: '#0078DD', fontWeight: 'bold', fontSize: 16 },
  text: { color: '#fff', marginTop: 4 },
  date: { color: '#aaa', fontSize: 12, marginTop: 6 },
});

import React, { useEffect, useState,useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  RefreshControl,Animated
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { FontAwesome } from '@expo/vector-icons';
import { useFonts, Figtree_400Regular, Figtree_700Bold } from "@expo-google-fonts/figtree";
import AsyncStorage from '@react-native-async-storage/async-storage';
import Header from './Include/header';
import Footer from './Include/footer';
import StickyHeader from './Include/stickyHeader';

export default function TransactionHistory() {
  const navigation = useNavigation();
  const scrollY = useRef(new Animated.Value(0)).current;
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    const getUserId = async () => {
      const userData = await AsyncStorage.getItem('userSession');
      if (userData) {
        const parsed = JSON.parse(userData);
        setUserId(parsed.user_id);
      }
    };
    getUserId();
  }, []);

  useEffect(() => {
    if (userId) fetchTransactions();
  }, [userId]);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const response = await fetch(`https://www.emrfinancial.in/api/biginner_plan.php?action=get_transactions&user_id=${userId}`);
      const data = await response.json();

      if (data.success) {
        setTransactions(data.data);
      } else {
        setTransactions([]);
      }
    } catch (error) {
      console.error("Error fetching transactions:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchTransactions();
  };

  const [fontsLoaded] = useFonts({
    Figtree_400Regular,
    Figtree_700Bold,
  });

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  const translateY = scrollY.interpolate({
    inputRange: [-300, 0, 300],
    outputRange: [100, 0, -100],
    extrapolate: 'clamp',
  });


  const renderItem = ({ item }) => (
    <LinearGradient
      colors={['#232526', '#414345']}
      style={styles.card}>
      <View style={styles.rowBetween}>
        <Text style={styles.typeText}>{item.type}</Text>
        <Text
          style={[
            styles.statusBadge,
            { backgroundColor: item.status === 'Approved' ? '#28a745' : '#f0ad4e' },
          ]}>
          {item.status}
        </Text>
      </View>

      <View style={styles.rowBetween}>
        <Text style={styles.label}>Amount:</Text>
        <Text style={styles.amount}>₹ {item.amount}</Text>
      </View>

      <View style={styles.rowBetween}>
        <Text style={styles.label}>Date:</Text>
        <Text style={styles.value}>{item.transaction_date}</Text>
      </View>
    </LinearGradient>
  );


  


  return (
    <View style={styles.container}>
      <StickyHeader scrollY={scrollY}/>
     <Animated.FlatList
  data={transactions}
  keyExtractor={(item) => item.transaction_id.toString()}
  renderItem={renderItem}
  onScroll={Animated.event(
    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
    { useNativeDriver: true }
  )}
  scrollEventThrottle={16}
  refreshControl={
    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
  }
  ListHeaderComponent={<Header />
    
  }
  contentContainerStyle={{ paddingBottom: 100 }}
/>
      <Footer />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 0,
    marginTop: 0,
    backgroundColor:'#141A21'
  },
  content: {
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
  },
  contentContainer: {
    padding: 10
  },
  pageTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    marginTop: 15,
    marginBottom: 10,
    textAlign: 'center',
  },
  card: {
    marginHorizontal: 15,
    marginVertical: 6,
    padding: 15,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 5,
    marginTop:20
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  typeText: {
    color: '#00BFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  label: { color: '#bbb', fontSize: 14 },
  value: { color: '#fff', fontSize: 14 },
  amount: { color: '#28a745', fontSize: 15, fontWeight: '700' },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
    color: '#fff',
    fontWeight: '600',
    overflow: 'hidden',
    fontSize: 13,
  },
  viewButton: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007bff',
    justifyContent: 'center',
    paddingVertical: 6,
    borderRadius: 8,
  },
  viewText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  noDataText: {
    textAlign: 'center',
    color: '#ccc',
    marginTop: 40,
    fontSize: 16,
  }
});

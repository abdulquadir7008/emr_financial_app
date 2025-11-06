import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Animated
} from "react-native";
import { useFonts, Figtree_400Regular, Figtree_700Bold } from "@expo-google-fonts/figtree";
import AsyncStorage from '@react-native-async-storage/async-storage';
import Header from './Include/header';
import Footer from './Include/footer';
import StickyHeader from './Include/stickyHeader';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

export default function walletScreen() {
  const scrollY = useRef(new Animated.Value(0)).current;
  const [fontsLoaded] = useFonts({
    Figtree_400Regular,
    Figtree_700Bold,
  });

  const [availableIncome, setAvailableIncome] = useState<string>("0");
  const [withdrawAmount, setWithdrawAmount] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [userId, setUserId] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState(null);

  const showMessage = (type, text) => {
    setMessageType(type);
    setMessage(text);

    // Auto-hide message after 3 seconds
    setTimeout(() => {
      setMessage('');
      setMessageType(null);
    }, 10000);
  };

  useEffect(() => {
    const getUserId = async () => {
      const userData = await AsyncStorage.getItem('userSession');
      if (userData) {
        const parsed = JSON.parse(userData);
        setUserId(parsed.user_id);
        fetchIncomeInfo(parsed.user_id);
      }
    };
    getUserId();
  }, []);

  const fetchIncomeInfo = async (uid: number) => {
    try {
      const response = await fetch(
        `https://www.emrfinancial.in/api/biginner_plan.php?action=get_income_info&user_id=${uid}`
      );
      const json = await response.json();
      if (json.success && json.data) {
        setAvailableIncome(json.data.total_available_income);
      }
    } catch (err) {
      showMessage('error', 'Failed to fetch available income.');
    } finally {
      setLoading(false);
    }
  };

  const handleWithdraw = async () => {
    if (!withdrawAmount || parseFloat(withdrawAmount) <= 0) {
      showMessage('error', 'Invalid Amount. Please enter a valid amount to withdraw.');
      return;
    }

    if (parseFloat(withdrawAmount) > parseFloat(availableIncome)) {
      showMessage('error', 'Insufficient Balance. Withdrawal amount exceeds available income.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(
        `https://www.emrfinancial.in/api/biginner_plan.php?action=withdraw_income&user_id=${userId}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ amount: parseFloat(withdrawAmount) }),
        }
      );

      const json = await response.json();
      if (json.success) {
        showMessage('success', json.message);
        setWithdrawAmount("");
        fetchIncomeInfo(userId!); // refresh available balance
      } else {
        showMessage('error', json.message || 'Withdrawal failed');
      }
    } catch (err) {
      showMessage('error', err || 'Unable to complete withdrawal');
    } finally {
      setSubmitting(false);
    }
  };

  if (!fontsLoaded || loading) {
    return (
      <View style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#141A21"
      }}>
        <ActivityIndicator size="large" color="#0078DD" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
    <StickyHeader scrollY={scrollY} />

    <KeyboardAwareScrollView
      enableOnAndroid
      extraScrollHeight={100}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContainer}
    >
      <Header />

      <Text style={styles.title}>Withdraw Income</Text>

      <View style={styles.withdrawCard}>
        {message ? (
          <View
            style={[
              styles.messageBox,
              messageType === 'success' ? styles.successBox : styles.errorBox,
            ]}
          >
            <Text style={styles.messageText}>{message}</Text>
          </View>
        ) : null}

        <TextInput
          style={styles.input}
          placeholder="Enter amount (₹)"
          placeholderTextColor="#999"
          keyboardType="numeric"
          value={withdrawAmount}
          onChangeText={setWithdrawAmount}
        />

        <TouchableOpacity
          style={[styles.button, submitting && { opacity: 0.6 }]}
          onPress={handleWithdraw}
          disabled={submitting}
        >
          <Text style={styles.buttonText}>
            {submitting ? "Processing..." : "Withdraw"}
          </Text>
        </TouchableOpacity>
      </View>

      
    </KeyboardAwareScrollView>
    <Footer />
  </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#141A21',
  },
  scrollContainer: {
    padding: 0,
    // alignItems: "center",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#020036",
  },
  title: {
    color: "#fff",
    fontSize: 26,
    fontWeight: "700",
    margin: 20,
  },
  withdrawCard: {
    backgroundColor: "#1C252E",
    borderRadius: 10,
    padding: 20,
    alignItems: "center",
    margin:20
  },
  input: {
    borderWidth: 1,
    borderColor: "#444",
    borderRadius: 8,
    padding: 12,
    color: "#fff",
    width: "100%",
    marginBottom: 15,
  },
  button: {
    backgroundColor: "#0078DD",
    paddingVertical: 12,
    borderRadius: 8,
    width: "100%",
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  messageBox: {
    marginTop: 15,
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 15
  },
  successBox: {
    backgroundColor: 'rgba(0, 200, 0, 0.2)',
    borderColor: '#00ff99',
    borderWidth: 1,
  },
  errorBox: {
    backgroundColor: 'rgba(255, 0, 0, 0.2)',
    borderColor: '#ff4c4c',
    borderWidth: 1,
  },
  messageText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
});

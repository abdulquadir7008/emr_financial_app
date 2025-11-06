import React, { useRef, useState, useEffect } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, 
  StyleSheet, ActivityIndicator, Animated, Alert 
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import Footer from './Include/footer';
import Header from './Include/header';
import StickyHeader from './Include/stickyHeader';
import { FontAwesome } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFonts, Figtree_400Regular, Figtree_700Bold } from "@expo-google-fonts/figtree";

export default function ProfileScreen() {
  const navigation = useNavigation();
  const scrollY = useRef(new Animated.Value(0)).current;

  const [fontsLoaded] = useFonts({ Figtree_400Regular, Figtree_700Bold });
  const [username, setuserData] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [bankForm, setBankForm] = useState(false);
  const [loading, setLoading] = useState(false);

  // address fields
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');

  // bank fields
  const [bankname, setBankname] = useState('');
  const [beneficyname, setBeneficyname] = useState('');
  const [accountnumber, setAccountnumber] = useState('');
  const [ifsccode, setIfsccode] = useState('');
  const [upi, setUpi] = useState('');
  const [upitype, setUpitype] = useState('');

  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState(null);

  const showMessage = (type, text) => {
    setMessageType(type);
    setMessage(text);
    setTimeout(() => { setMessage(''); setMessageType(null); }, 5000);
  };

  useEffect(() => {
    const getStoredUser = async () => {
      const storedUserData = await AsyncStorage.getItem('userSession');
      if (storedUserData) setuserData(JSON.parse(storedUserData));
    };
    getStoredUser();
  }, []);

  const handleSaveAddress = async () => {
    if (!street || !city || !state || !pincode)
      return showMessage('error', 'Please fill all fields.');

    setLoading(true);
    try {
      const user_id = username?.user_id || 16;
      const response = await fetch(
        `https://www.emrfinancial.in/api/profile.php?action=update_address&user_id=${user_id}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ street, city, state, pincode }),
        }
      );

      const data = await response.json();
      if (data.status === 'success') {
        const updated = { ...username, address_details: `${street}, ${city}, ${state} - ${pincode}` };
        await AsyncStorage.setItem('userSession', JSON.stringify(updated));
        setuserData(updated);
        showMessage('success', 'Address updated successfully.');
        setShowForm(false);
      } else {
        showMessage('error', data.message || 'Failed to update address.');
      }
    } catch {
      showMessage('error', 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  const getBankDetails = async () => {
    try {
      const user_id = username?.user_id || 16;
      const response = await fetch(
        `https://www.emrfinancial.in/api/profile.php?action=get_bank_details&user_id=${user_id}`
      );
      const data = await response.json();
      if (data.status === "success" && data.data) {
        const bank = data.data;
        setBankname(bank.bank_name || "");
        setBeneficyname(bank.beneficy_name || "");
        setAccountnumber(bank.account_number?.toString() || "");
        setIfsccode(bank.ifsc_code || "");
        setUpi(bank.upi || "");
        setUpitype(bank.upi_type || "");
      }
    } catch (e) {
      console.log("Error fetching bank:", e);
    }
  };

  useEffect(() => { if (username?.user_id) getBankDetails(); }, [username]);

  const handleSaveBankDetails = async () => {
    if (!bankname || !beneficyname || !accountnumber || !ifsccode)
      return showMessage('error', 'Please fill all required fields.');

    setLoading(true);
    try {
      const user_id = username?.user_id || 16;
      const response = await fetch(
        `https://www.emrfinancial.in/api/profile.php?action=add_bank_details&user_id=${user_id}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ bank_name: bankname, beneficy_name: beneficyname, account_number: accountnumber, ifsc_code: ifsccode, upi, upi_type: upitype }),
        }
      );
      const data = await response.json();
      if (data.status === 'success') {
        showMessage('success', 'Bank details updated successfully.');
        setBankForm(false);
        getBankDetails();
      } else {
        showMessage('error', data.message || 'Failed to update bank details.');
      }
    } catch {
      showMessage('error', 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  if (!fontsLoaded)
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#141A21' }}>
        <ActivityIndicator size="large" color="#0078DD" />
      </View>
    );

  return (
    <View style={styles.container}>
      <StickyHeader scrollY={scrollY} />
      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
      >
        <Header />

        <View style={styles.bodyContent}>
          {message ? (
            <View style={[styles.messageBox, messageType === 'success' ? styles.successBox : styles.errorBox]}>
              <Text style={styles.messageText}>{message}</Text>
            </View>
          ) : null}

          {/* Address Section */}
          <LinearGradient colors={['#1C252E', '#1C252E']} style={styles.sectionBox}>
            <Text style={styles.sectionTitle}>Address Details</Text>
            <Text style={styles.sectionText}>
              {username?.address_details || 'No address added yet'}
            </Text>
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: '#33b110' }]}
              onPress={() => setShowForm(!showForm)}
            >
              <Text style={styles.btnText}>{username?.address_details ? 'Update' : 'Add'} Address</Text>
            </TouchableOpacity>

            {showForm && (
              <View style={styles.formContainer}>
                <TextInput style={styles.input} placeholder="Street" placeholderTextColor="#999" value={street} onChangeText={setStreet} />
                <TextInput style={styles.input} placeholder="City" placeholderTextColor="#999" value={city} onChangeText={setCity} />
                <TextInput style={styles.input} placeholder="State" placeholderTextColor="#999" value={state} onChangeText={setState} />
                <TextInput style={styles.input} placeholder="Pincode" placeholderTextColor="#999" keyboardType="numeric" value={pincode} onChangeText={setPincode} />
                <TouchableOpacity style={[styles.button, { backgroundColor: '#EC662A' }]} onPress={handleSaveAddress}>
                  {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Save</Text>}
                </TouchableOpacity>
              </View>
            )}
          </LinearGradient>

          {/* Bank Section */}
          <LinearGradient colors={['#1C252E', '#1C252E']} style={styles.sectionBox}>
            <Text style={styles.sectionTitle}>Bank Details</Text>
            {bankname ? (
              <View style={{ marginTop: 10 }}>
                <Text style={styles.sectionText}>Bank: {bankname}</Text>
                <Text style={styles.sectionText}>Beneficiary: {beneficyname}</Text>
                <Text style={styles.sectionText}>Account No: {accountnumber}</Text>
                <Text style={styles.sectionText}>IFSC: {ifsccode}</Text>
                <Text style={styles.sectionText}>UPI: {upi}</Text>
              </View>
            ) : (
              <Text style={styles.sectionText}>No bank details added yet</Text>
            )}
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: '#0078DD' }]}
              onPress={() => setBankForm(!bankForm)}
            >
              <Text style={styles.btnText}>{bankname ? 'Update' : 'Add'} Bank Details</Text>
            </TouchableOpacity>

            {bankForm && (
              <View style={styles.formContainer}>
                <TextInput style={styles.input} placeholder="Bank Name" placeholderTextColor="#999" value={bankname} onChangeText={setBankname} />
                <TextInput style={styles.input} placeholder="Beneficiary Name" placeholderTextColor="#999" value={beneficyname} onChangeText={setBeneficyname} />
                <TextInput style={styles.input} placeholder="Account Number" placeholderTextColor="#999" value={accountnumber} onChangeText={setAccountnumber} />
                <TextInput style={styles.input} placeholder="IFSC Code" placeholderTextColor="#999" value={ifsccode} onChangeText={setIfsccode} />
                <TextInput style={styles.input} placeholder="UPI" placeholderTextColor="#999" value={upi} onChangeText={setUpi} />
                <TextInput style={styles.input} placeholder="UPI Type" placeholderTextColor="#999" value={upitype} onChangeText={setUpitype} />
                <TouchableOpacity style={[styles.button, { backgroundColor: '#EC662A' }]} onPress={handleSaveBankDetails}>
                  {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Save</Text>}
                </TouchableOpacity>
              </View>
            )}
          </LinearGradient>

          {/* Logout */}
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={() => {
              Alert.alert('Logout', 'Are you sure?', [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Logout',
                  onPress: async () => {
                    await AsyncStorage.clear();
                    navigation.reset({ index: 0, routes: [{ name: 'index' }] });
                  },
                },
              ]);
            }}
          >
            <LinearGradient colors={['#FF3B30', '#EC662A']} style={styles.logoutGradient}>
              <FontAwesome name="power-off" size={18} color="#fff" style={{ marginRight: 8 }} />
              <Text style={styles.logoutText}>Logout</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </Animated.ScrollView>
      <Footer />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#141A21' },
  bodyContent: { padding: 20, alignItems: 'center' },
  sectionBox: { borderRadius: 16, width: '100%', padding: 20, marginBottom: 20 },
  sectionTitle: { color: '#fff', fontSize: 18, fontWeight: '700' },
  sectionText: { color: '#ccc', fontSize: 15, marginVertical: 5 },
  formContainer: { marginTop: 10 },
  input: { borderWidth: 1, borderColor: '#444', borderRadius: 8, padding: 10, color: '#fff', marginVertical: 5 },
  button: { borderRadius: 8, padding: 12, alignItems: 'center', marginTop: 10 },
  buttonText: { color: '#fff', fontWeight: '600' },
  actionBtn: { borderRadius: 5, marginTop: 10, alignSelf: 'flex-end', paddingVertical: 8, paddingHorizontal: 20 },
  btnText: { color: '#fff', fontSize: 16 },
  messageBox: { padding: 10, borderRadius: 8, marginBottom: 15 },
  successBox: { backgroundColor: 'rgba(0,200,0,0.2)', borderColor: '#00ff99', borderWidth: 1 },
  errorBox: { backgroundColor: 'rgba(255,0,0,0.2)', borderColor: '#ff4c4c', borderWidth: 1 },
  messageText: { color: '#fff', textAlign: 'center' },
  logoutButton: { width: '80%', borderRadius: 50, overflow: 'hidden', marginTop: 30 },
  logoutGradient: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingVertical: 12, borderRadius: 50 },
  logoutText: { color: '#fff', fontSize: 18, fontWeight: '700' },
});

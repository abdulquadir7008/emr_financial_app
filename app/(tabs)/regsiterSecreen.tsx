import React, { useRef, useState, useEffect } from 'react';
import {
  StyleSheet,
  TextInput,
  View,
  TouchableOpacity,
  Text,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  ScrollView,
  Platform, Image
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import axios from 'axios';
import { useFonts, Figtree_400Regular, Figtree_700Bold } from "@expo-google-fonts/figtree";
import AsyncStorage from '@react-native-async-storage/async-storage';

const REGISTER_API_URL = 'https://www.emrfinancial.in/api/register.php';

export default function regsiterSecreen() {
  const navigation = useNavigation();
  const route = useRoute();

  const initialPhoneNumber = route.params?.phoneNumber || '';
  const initialCountryCode = route.params?.countryCode || '91';

  const [fullname, setFullname] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState(initialPhoneNumber);
  const [countryCode, setCountryCode] = useState(initialCountryCode);
  const [refer, setRefer] = useState('');

  const [passcode, setPasscode] = useState(['', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(null);

  const passcodeInputRefs = [useRef(null), useRef(null), useRef(null), useRef(null)];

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
    if (initialPhoneNumber) {
      console.log('Final Phone Number Set (from route.params):', initialPhoneNumber);
      return;
    }
    const getStoredNumber = async () => {
      try {
        const storedNumber = await AsyncStorage.getItem('userPhoneNumber');
        if (storedNumber !== null) {

          let localPhoneNumber = storedNumber;
          let fetchedCountryCode = initialCountryCode;
          if (storedNumber.startsWith('+')) {
            fetchedCountryCode = storedNumber.substring(1, 3);
            localPhoneNumber = storedNumber.substring(3);
          } else if (storedNumber.length > 10) {
            localPhoneNumber = storedNumber.slice(-10);
          }

          setPhone(localPhoneNumber);
          setCountryCode(fetchedCountryCode);
        }
      } catch (e) {
        console.error("Failed to fetch stored phone number:", e);
      }
    };
    getStoredNumber();
  }, []);
  const [fontsLoaded] = useFonts({
    Figtree_400Regular,
    Figtree_700Bold,
  });

  if (!fontsLoaded) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
      </View>
    );
  }
  const handlePasscodeChange = (text, index) => {
    const newDigit = text.length > 1 ? text.slice(-1) : text;
    const newPasscode = [...passcode];
    newPasscode[index] = newDigit;
    setPasscode(newPasscode);

    if (newDigit && index < 3) {
      passcodeInputRefs[index + 1].current?.focus();
    } else if (!newDigit && index > 0) {
      passcodeInputRefs[index - 1].current?.focus();
    }
  };
  const handleRegister = async () => {
    const fullPasscode = passcode.join('');
    if (!fullname || !phone || !email || fullPasscode.length !== 4) {
      showMessage('error', 'Incomplete Data. Please fill in all fields and a 4-digit passcode.');
      return;
    }
    const emailRegex = /\S+@\S+\.\S+/;
    if (!emailRegex.test(email)) {
      showMessage('error', 'Invalid Email. Please enter a valid email address.');
      return;
    }

    setLoading(true);

    const fullPhoneNumber = phone.trim();
    const finalCountryCode = countryCode.startsWith('+') ? countryCode.substring(1) : countryCode;

    const requestBody = {
      fullname: fullname,
      phone: fullPhoneNumber,
      email: email.trim(),
      passcode: fullPasscode,
      country_code: finalCountryCode,
      refer: refer
    };


    try {
      const response = await axios.post(REGISTER_API_URL, requestBody, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const responseData = response.data;

      if (responseData && (responseData.status === 'success' || responseData.success === true)) {

        await AsyncStorage.setItem('userSession', JSON.stringify(responseData));

        const userId = responseData.user_id;

        if (userId) {
          navigation.navigate('verifyPassword', {
            userId: userId,
            phone: fullPhoneNumber,
            countryCode: finalCountryCode
          });
        } else {
          showMessage('error', 'API Error. Registration succeeded but missing user ID for verification.');
          navigation.navigate('registerScreen');
        }

      } else {
        const errorMessage = responseData.message || 'Registration failed. Please try a different phone number or email.';
        Alert.alert('Registration Failed', errorMessage);
        showMessage('error', errorMessage || 'Registration Failed.');

        setPasscode(['', '', '', '']);
        passcodeInputRefs[0].current?.focus();
      }

    } catch (error) {
      showMessage('error', 'Network Error Failed. Could not connect to the server. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.headerBanner}>
          <Image
            source={require('@/assets/images/emr_fincancial.png')}
            style={{ width: 150, height: 60 }}
          />
          <Text style={styles.subtitle}>All your daily service in one app.</Text>
        </View>
        {message ? (
          <View style={[
            styles.messageBox,
            messageType === 'success' ? styles.successBox : styles.errorBox
          ]}>
            <Text style={styles.messageText}>{message}</Text>
          </View>
        ) : null}
        <View style={styles.wrapperContent}>

          <Text style={styles.heading}>Tell us about YourSelf</Text>

          {/* Fullname Input */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Fullname</Text>
            <TextInput
              style={styles.input}
              value={fullname}
              onChangeText={setFullname}
              autoCapitalize="words"
              placeholder="Your full name"
            />
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Phone (CC: +{countryCode})</Text>
            <TextInput
              style={styles.input}
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              maxLength={10}
              placeholder="e.g., 9583439752"
            />
          </View>


          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholder="example@email.com"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Refer ID (Optional)</Text>
            <TextInput
              style={styles.input}
              value={refer}
              onChangeText={setRefer}
              autoCapitalize="words"
              placeholder="Like emr00058"
            />
          </View>

          <Text style={{ fontSize: 16, marginTop: 10, color: '#919EAB', marginBottom: 10, fontFamily: "Figtree_700Bold" }}>Set your 4 digit Passcode</Text>
          <View style={styles.passcodeRow}>
            {passcode.map((digit, index) => (
              <TextInput
                key={index}
                ref={passcodeInputRefs[index]}
                style={[
                  styles.passcodeInput,
                  { borderColor: index === activeIndex ? '#0057ff' : '#919EAB33' } // 👈 active border
                ]}
                value={digit}
                onChangeText={(text) => handlePasscodeChange(text, index)}
                keyboardType="numeric"
                maxLength={1}
                secureTextEntry={true}
                selectionColor={'#fff'}
                onFocus={() => setActiveIndex(index)}  // 👈 set active input
                onBlur={() => setActiveIndex(null)}   // 👈 reset when blurred
                onKeyPress={({ nativeEvent }) => {
                  if (nativeEvent.key === 'Backspace' && !digit && index > 0) {
                    passcodeInputRefs[index - 1].current?.focus();
                  }
                }}
              />
            ))}
          </View>


          <TouchableOpacity
            style={styles.button}
            onPress={handleRegister}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Proceed</Text>
            )}
          </TouchableOpacity>

          <View style={styles.otpSection}>
            <View style={styles.otpIndicator}></View>
            <Text style={styles.otpText}>Resent OTP in 19</Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#141A21'
  },
  scrollContent: {
    flexGrow: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center"
  },
  headerBanner: {
    width: '100%',
    height: 140,
    borderBottomColor: '#919EAB1F',
    borderBottomWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 30,
  },
  wrapperContent: {
    padding: 20
  },
  heading: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 35,
    color: '#919EAB',
    fontFamily: "Figtree_700Bold"
  },
  inputGroup: {
    marginBottom: 15,
  },
  label: {
    fontFamily: "Figtree_400Regular",
    fontSize: 14,
    marginBottom: 4,
    color: '#919EAB',
  },
  input: {
    width: '100%',
    paddingHorizontal: 10,
    borderRadius: 5,
    height: 50,
    fontSize: 16,
    backgroundColor: '#1C252E',
    color: '#919EAB'
  },
  passcodeRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    justifyContent: 'space-between',
    paddingHorizontal: '10%',
    marginBottom: 40,
  },
  passcodeInput: {
    width: 50,
    height: 50,
    fontSize: 24,
    textAlign: 'center',
    borderWidth: 2,
    borderColor: '#EC662A',
    borderRadius: 5,
    color: '#fff'
  },
  button: {
    backgroundColor: '#0057ff',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    width: '100%',
    height: 55,
    justifyContent: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontFamily: "Figtree_700Bold",
    fontWeight: 'bold'
  },
  title: {
    fontSize: 46,
    fontWeight: "bold",
    marginBottom: 8,
    fontFamily: "Figtree_700Bold",
    color: '#fff'
  },
  subtitle: {
    fontSize: 16,
    color: "#919EAB",
    fontFamily: "Figtree_400Regular"
  },
  otpSection: {
    marginTop: 30,
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  otpIndicator: {
    backgroundColor: '#0057ff',
    width: 50,
    height: 15,
    borderRadius: 20,
  },
  otpText: {
    color: 'grey',
    fontWeight: 'bold',
    marginTop: -2
  },
  messageBox: {
    margin: 15,
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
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
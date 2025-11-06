import React, { useRef, useState, useEffect } from 'react';
import {
  Image,
  StyleSheet,
  TextInput,
  View,
  TouchableOpacity,
  Text,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
} from 'react-native';
import axios from 'axios';
import { useNavigation } from '@react-navigation/native';
import { useFonts, Figtree_400Regular, Figtree_700Bold } from "@expo-google-fonts/figtree";
import AsyncStorage from '@react-native-async-storage/async-storage';

const LOGIN_API_URL = 'https://www.emrfinancial.in/api/login.php';

export default function loginScreen() {
  const navigation = useNavigation();
  const [passcode, setPasscode] = useState(['', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [username, setUsername] = useState('');
  const inputRefs = [useRef(null), useRef(null), useRef(null), useRef(null)];
  const [activeIndex, setActiveIndex] = useState(null);
  const [usePhoneNumber, setUsePhoneNumber] = useState(null);
  const [UseCountryCode, setUseCountryCode] = useState(null);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState(null);

  const showMessage = (type, text) => {
    setMessageType(type);
    setMessage(text);

    // Auto-hide message after 3 seconds
    setTimeout(() => {
      setMessage('');
      setMessageType(null);
    }, 3000);
  };

  useEffect(() => {
    const loadStoredData = async () => {
      try {
        const [storedFullNumber, storedPhone, storedCountry] = await Promise.all([
          AsyncStorage.getItem('userPhoneNumber'),
          AsyncStorage.getItem('phone_number'),
          AsyncStorage.getItem('country_code')
        ]);

        if (storedFullNumber) setUsername(storedFullNumber);
        if (storedPhone) setUsePhoneNumber(storedPhone);
        if (storedCountry) setUseCountryCode(storedCountry);

      } catch (error) {
        console.error('Failed to fetch stored data:', error);
      }
    };

    loadStoredData();
  }, []);

  const handlePasscodeChange = (text, index) => {
    const newDigit = text.length > 1 ? text.slice(-1) : text;
    const newPasscode = [...passcode];
    newPasscode[index] = newDigit;
    setPasscode(newPasscode);

    if (newDigit && index < 3) {
      inputRefs[index + 1].current?.focus();
    } else if (!newDigit && index > 0) {
      inputRefs[index - 1].current?.focus();
    }
  };

  const handleLogin = async () => {
    const fullPasscode = passcode.join('');

    if (fullPasscode.length !== 4) {
      showMessage('error', 'Please enter your 4-digit passcode.');
      return;
    }

    if (!username) {
      showMessage('error', 'Username (Phone Number) not found. Please go back and re-enter');
      return;
    }

    setLoading(true);

    const requestBody = {
      phone: usePhoneNumber,
      country_code: UseCountryCode,
      passcode: fullPasscode
    };

    try {
      const response = await axios.post(LOGIN_API_URL, requestBody, {
        headers: {
          'Content-Type': 'application/json',
        },
      });
      const responseData = response.data;
      if (responseData && responseData.status === 'success') {
        const userData = {
          isLoggedIn: 'true',
          phoneNumber: username,
          loginTime: new Date().toISOString()
        };
        await AsyncStorage.setItem('userSession', JSON.stringify(responseData));
        showMessage('success', 'Login Successful.');
        navigation.navigate('homeScreen');

      } else {
        const errorMessage = responseData.message || 'Invalid Passcode or Login Failed.';
        showMessage('error', errorMessage);
        setPasscode(['', '', '', '']);
        inputRefs[0].current?.focus();
      }

    } catch (error) {
      showMessage('error', 'Network Error. Could not connect to the server');
    } finally {
      setLoading(false);
    }
  };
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

  const handleForgotPasscode = async () => {
    if (!usePhoneNumber) {
      showMessage('error', 'Phone number not found. Please go back and re-enter.');
      return;
    }
    setLoading(true);
    try {
      const requestBody = {
        phone: usePhoneNumber,
      };
      const response = await fetch('https://www.emrfinancial.in/api/forget.php?action=forgot_passcode', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });
      const responseData = await response.json();
      if (responseData.status === 'success') {
        showMessage('success', responseData.message);
        navigation.navigate('resetPassword', { phone: username });
      } else {
        showMessage('error', responseData.message || 'Unable to send OTP.');
      }
    } catch (error) {
      showMessage('error', 'Could not connect to the server.');
    } finally {
      setLoading(false);
    }
  };


  const displayedUsername = username || 'Not loaded...';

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


        <View style={styles.wrapperContent}>
          {message ? (
            <View style={[
              styles.messageBox,
              messageType === 'success' ? styles.successBox : styles.errorBox
            ]}>
              <Text style={styles.messageText}>{message}</Text>
            </View>
          ) : null}

          <Text style={{ fontSize: 18, color: '#fff', marginTop: 20, fontWeight: 'bold', marginBottom: 5, fontFamily: "Figtree_400Regular" }}>
            Welcome back, {displayedUsername}
          </Text>

          <Text style={{ fontSize: 16, marginTop: 20, color: '#919EAB', marginBottom: 10, fontFamily: "Figtree_700Bold" }}>
            Enter your 4 digit Passcode
          </Text>

          {/* Passcode Inputs */}
          <View style={styles.inputRow}>
            {passcode.map((digit, index) => (
              <TextInput
                key={index}
                ref={inputRefs[index]}
                style={[
                  styles.input,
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
                    inputRefs[index - 1].current?.focus();
                  }
                }}
              />
            ))}
          </View>

          <TouchableOpacity
            style={styles.button}
            onPress={handleLogin}
            disabled={loading || !username}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Proceed</Text>
            )}
          </TouchableOpacity>

          <View style={styles.footerLinks}>
            <TouchableOpacity onPress={handleForgotPasscode} >
              <Text style={styles.forgotPasscodeText}>Forget Passcode</Text>
            </TouchableOpacity>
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
  headerBanner: {
    width: '100%',
    height: 200,
    borderBottomColor: '#919EAB1F',
    borderBottomWidth: 1,
    justifyContent: "center",
    alignItems: "center",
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
  wrapperContent: {
    padding: 20
  },
  bioContent: {
    justifyContent: "center",
    alignItems: "center",
    flexDirection: 'row',
    borderTopWidth: 1,
    marginTop: 20,
    borderColor: '#ccc',
    padding: 15
  },
  inputRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    justifyContent: 'space-between',
    paddingHorizontal: '10%',
  },
  input: {
    width: 50,
    height: 50,
    fontSize: 24,
    textAlign: 'center',
    borderWidth: 2,
    borderColor: '#919EAB33',
    borderRadius: 5,
    color: '#fff',
    backgroundColor: '#1C252E'
  },
  button: {
    backgroundColor: '#0057ff',
    padding: 10,
    borderRadius: 10,
    alignItems: 'center',
    width: '100%',
    marginTop: 20

  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontFamily: "Figtree_700Bold",
    fontWeight: 'bold'
  },
  footerLinks: {
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20
  },
  forgotPasscodeText: {
    borderBottomWidth: 1,
    borderColor: '#919EAB',
    color: '#919EAB'
  },
  messageBox: {
    marginTop: 15,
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

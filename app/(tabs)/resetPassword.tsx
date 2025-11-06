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
  Platform,
  ScrollView, Image
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useFonts, Figtree_400Regular, Figtree_700Bold } from "@expo-google-fonts/figtree";
import AsyncStorage from '@react-native-async-storage/async-storage';


export default function resetPasswordScreen() {
  const navigation = useNavigation();
  const route = useRoute();

  const userId = route.params?.userId;
  const phoneNumber = route.params?.phone || '0000000000';
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [passcode, setPasscode] = useState(['', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(19);
  const [activeIndex, setActiveIndex] = useState(null);
  const [deckIndex, setDeckIndex] = useState(null);
  const [usePhoneNumber, setUsePhoneNumber] = useState(null);

  const otpInputRefs = [
    useRef(null), useRef(null), useRef(null), useRef(null), useRef(null), useRef(null)
  ];
  const inputRefs = [useRef(null), useRef(null), useRef(null), useRef(null)];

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
    let interval;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

  const [fontsLoaded] = useFonts({
    Figtree_400Regular,
    Figtree_700Bold,
  });

  useEffect(() => {
    const getPhoneNumber = async () => {
      try {
        const phnumber = await AsyncStorage.getItem('phone_number');
        if (phnumber !== null) {
          setUsePhoneNumber(phnumber);
        }
      } catch (e) {
        console.error("Failed to fetch stored phone number:", e);
      }
    };
    getPhoneNumber();
  }, []);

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
      inputRefs[index + 1].current?.focus();
    } else if (!newDigit && index > 0) {
      inputRefs[index - 1].current?.focus();
    }
  };
  const handleOtpChange = (text, index) => {
    const newDigit = text.length > 1 ? text.slice(-1) : text;
    const newOtp = [...otp];
    newOtp[index] = newDigit;
    setOtp(newOtp);

    if (newDigit && index < 5) {
      otpInputRefs[index + 1].current?.focus();
    } else if (!newDigit && index > 0) {
      otpInputRefs[index - 1].current?.focus();
    }
  };
  const handleVerify = async () => {
    const fullOtp = otp.join('');
    const newPasscode = passcode.join('');

    if (!phoneNumber) {
      showMessage('error', 'Phone number missing. Please try again.');
      return;
    }

    if (fullOtp.length !== 6) {
      showMessage('error', 'Incomplete OTP. Please enter all 6 digits.');
      return;
    }

    if (newPasscode.length !== 4) {
      showMessage('error', 'Incomplete Passcode. Please enter all 4 digits of your new passcode.');
      return;
    }

    setLoading(true);

    const requestBody = {
      phone: usePhoneNumber,
      otp: fullOtp,
      new_passcode: newPasscode,
    };

    try {
      const response = await fetch('https://www.emrfinancial.in/api/forget.php?action=reset_passcode', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      const responseData = await response.json();

      if (responseData.status === 'success') {
        Alert.alert('Success', responseData.message, [
          { text: 'OK', onPress: () => navigation.navigate('loginScreen') },
        ]);
      } else {
        showMessage('error', responseData.message || 'Reset failed.');
      }
    } catch (error) {
      console.error('Reset Passcode API Error:', error);
      showMessage('error', error || 'Network Error. Could not connect to the server');
    } finally {
      setLoading(false);
    }
  };
  const handleResendOtp = () => {
    if (resendTimer === 0) {
      showMessage('error', 'Resend OTP. OTP has been resent! (API call pending.');
      setResendTimer(19);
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
        <View style={styles.wrapperContent}>
          <Text style={styles.heading}>Reset Passcode</Text>
          <Text style={styles.paragraph}>This verifies your Identity and helps you securely log in to ServHub.</Text>
          {message ? (
            <View style={[
              styles.messageBox,
              messageType === 'success' ? styles.successBox : styles.errorBox
            ]}>
              <Text style={styles.messageText}>{message}</Text>
            </View>
          ) : null}
          <Text style={{ fontSize: 16, marginTop: 20, color: '#919EAB', marginBottom: 10, fontFamily: "Figtree_700Bold" }}>
            Enter your New 4 digit Passcode
          </Text>

          {/* Passcode Inputs */}
          <View style={styles.inputRow}>
            {passcode.map((deckDigit, index) => (
              <TextInput
                key={index}
                ref={inputRefs[index]}
                style={[
                  styles.inputInner,
                  { borderColor: index === deckIndex ? '#0057ff' : '#919EAB33' } // 👈 active border
                ]}
                value={deckDigit}
                onChangeText={(text) => handlePasscodeChange(text, index)}
                keyboardType="numeric"
                maxLength={1}
                secureTextEntry={true}
                selectionColor={'#fff'}
                onFocus={() => setDeckIndex(index)}  // 👈 set active input
                onBlur={() => setDeckIndex(null)}   // 👈 reset when blurred
                onKeyPress={({ nativeEvent }) => {
                  if (nativeEvent.key === 'Backspace' && !digit && index > 0) {
                    inputRefs[index - 1].current?.focus();
                  }
                }}
              />
            ))}
          </View>

          <Text style={styles.otpLabel}>
            Enter OTP sent to {phoneNumber.length > 10 ? phoneNumber.substring(0, phoneNumber.length - 10) : '91'} {phoneNumber.slice(-10)}
          </Text>
          <View style={[styles.otpRow]}>
            {otp.map((digit, index) => (
              <TextInput
                key={index}
                ref={otpInputRefs[index]}
                style={[
                  styles.otpInput,
                  { borderColor: index === activeIndex ? '#0057ff' : '#919EAB33' } // 👈 active border
                ]}
                value={digit}
                onChangeText={(text) => handleOtpChange(text, index)}
                keyboardType="numeric"
                maxLength={1}
                selectionColor={'#fff'}
                onFocus={() => setActiveIndex(index)}  // 👈 set active input
                onBlur={() => setActiveIndex(null)}
                onKeyPress={({ nativeEvent }) => {
                  if (nativeEvent.key === 'Backspace' && !digit && index > 0) {
                    otpInputRefs[index - 1].current?.focus();
                  }
                }}
              />
            ))}
          </View>

          <TouchableOpacity
            style={styles.button}
            onPress={handleVerify}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Proceed</Text>
            )}
          </TouchableOpacity>

          <View style={styles.resendSection}>
            <View style={[styles.resendIndicator, { opacity: resendTimer > 0 ? 1 : 0.2 }]}></View>

            <TouchableOpacity
              onPress={handleResendOtp}
              disabled={resendTimer > 0}
            >
              <Text style={[styles.resendText, { color: resendTimer > 0 ? 'grey' : '#EC662A' }]}>
                Resend OTP {resendTimer > 0 ? `in ${resendTimer}` : 'Now'}
              </Text>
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
    marginBottom: 5,
    fontFamily: "Figtree_700Bold",
    color: '#919EAB'
  },
  paragraph: {
    fontFamily: "Figtree_400Regular",
    marginBottom: 20,
    color: '#919EAB'
  },
  otpLabel: {
    fontSize: 16,
    marginTop: 50,
    fontFamily: "Figtree_700Bold",
    color: '#919EAB'
  },
  otpRow: {
    flexDirection: 'row',
    gap: 8,
    width: '100%',
    justifyContent: 'space-between',
    paddingHorizontal: 0,
    marginBottom: 40,
  },
  otpInput: {
    flex: 1,
    height: 50,
    fontSize: 24,
    textAlign: 'center',
    borderBottomWidth: 2,
    borderColor: '#EC662A',
    borderRadius: 5,
    color: '#fff'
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
  resendSection: {
    marginTop: 30,
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  resendIndicator: {
    backgroundColor: '#EC662A',
    width: 50,
    height: 15,
    borderRadius: 20,
  },
  resendText: {
    fontWeight: 'bold',
    marginTop: -2,
    fontFamily: "Figtree_700Bold"
  },
  inputRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    justifyContent: 'space-between',
    paddingHorizontal: '10%',
  },
  inputInner: {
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
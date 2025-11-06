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

const VERIFY_API_URL = 'https://www.emrfinancial.in/api/verify.php';

export default function VerifyPasswordScreen() {
  const navigation = useNavigation();
  const route = useRoute();

  const userId = route.params?.userId; 
  const phoneNumber = route.params?.phone || '0000000000';
  const country_code = route.params?.countryCode;
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(19);
  const [activeIndex, setActiveIndex] = useState(null);
  const otpInputRefs = [
    useRef(null), useRef(null), useRef(null), useRef(null), useRef(null), useRef(null)
  ];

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

  if (!fontsLoaded) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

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
    if (!userId) {
        Alert.alert('Error', 'User ID is missing. Please re-register.');
        return;
    }
    if (fullOtp.length !== 6) {
      Alert.alert('Incomplete Data', 'Please enter the full 6-digit OTP.');
      return;
    }
    
    setLoading(true);

    const requestBody = {
        user_id: userId,
        otp: fullOtp,
    };

    try {
        const response = await fetch(VERIFY_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestBody),
        });

        const responseData = await response.json(); 
        
        if (responseData && (responseData.status === 'success' || responseData.success === true)) {       
            Alert.alert('Success', 'Verification successful! You are now logged in.');
            navigation.navigate('homeScreen'); 
            
        } else {
            const errorMessage = responseData.message || 'Verification failed. Please check your OTP.';
            Alert.alert('Verification Failed', errorMessage);
            setOtp(['', '', '', '', '', '']);
            otpInputRefs[0].current?.focus();
        }

    } catch (error) {
        console.error('Verification API Error:', error);
        Alert.alert('Network Error', 'Could not connect to the server. Please check your connection.');
    } finally {
        setLoading(false);
    }
  };
  const handleResendOtp = () => {
    if (resendTimer === 0) {
      Alert.alert('Resend OTP', 'OTP has been resent! (API call pending)');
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
                <Text style={styles.heading}>Verify Your Mobile Number</Text>
                <Text style={styles.paragraph}>This verifies your Identity and helps you securely log in to ServHub.</Text>
                
                <Text style={styles.otpLabel}>
                    Enter OTP sent to +{country_code} {phoneNumber.slice(-10)}
                </Text>
                <View style={styles.otpRow}>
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
    color:'#919EAB'
  },
  paragraph: {
    fontFamily: "Figtree_400Regular",
    marginBottom: 20,
    color: '#919EAB'
  },
  otpLabel: { 
    fontSize: 16, 
    marginTop: 20, 
    marginBottom: 25, 
    fontFamily: "Figtree_700Bold",
    color:'#919EAB'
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
    color:'#fff'
  },
  button: {
    backgroundColor: '#0057ff',
    padding: 10,
    borderRadius: 10,
    alignItems: 'center',
    width: '100%',
    marginTop:20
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
  }
});
import React, { useRef, useState } from 'react';
import { 
  Image, 
  StyleSheet, 
  View, 
  TouchableOpacity, 
  Text, 
  LogBox, 
  ActivityIndicator, 
  Alert,
  KeyboardAvoidingView, 
  ScrollView, 
  Platform, FlatList
} from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage'; 
import { useNavigation } from '@react-navigation/native';
import PhoneInput from 'react-native-phone-number-input';
import { useFonts, Figtree_400Regular, Figtree_700Bold } from "@expo-google-fonts/figtree";


LogBox.ignoreLogs(['defaultProps will be removed']);

const API_URL = 'https://www.emrfinancial.in/api/register.php';

export default function HomeScreen() {
  const navigation = useNavigation();
  const phoneInput = React.useRef(null);
  const [value, setValue] = React.useState(''); 
  const [formattedValue, setFormattedValue] = React.useState('');
  const [loading, setLoading] = useState(false); 
  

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

  // --- Logic to Handle Phone Number Check and Navigation ---
  const handleProceed = async () => {
    // 1. Basic Validation
    // if (!phoneInput.current?.isValidNumber(value)) {
    //   Alert.alert('Invalid Number', 'Please enter a valid mobile number.');
    //   return;
    // }

    setLoading(true);

    try {
      const nationalNumber = value.trim(); 
      const countryCode = phoneInput.current?.getCallingCode() || '91';
      const response = await axios.get(API_URL);
      const data = response.data;

    const matchedUser = data.find(user =>
      user.phone === nationalNumber &&
      user.country_code === countryCode
    );
      
      if (matchedUser) {
        if (matchedUser.status === "1") {
          const fullPhoneNumber = `+${matchedUser.country_code}${matchedUser.phone}`;
          await AsyncStorage.setItem('userPhoneNumber', fullPhoneNumber);
          await AsyncStorage.setItem('country_code', matchedUser.country_code);
          await AsyncStorage.setItem('phone_number', matchedUser.phone);

          navigation.navigate('loginScreen', { phoneData: matchedUser }); 
          
        } else if (matchedUser.status === "0") {
          console.log('User found but status is 0. Requires verification.');
          Alert.alert(
            'Verification Required', 
            'Your account requires verification. Please check your email or contact support.'
          );
        } else {
            Alert.alert('Error', 'Account status is unclear. Please contact support.');
        }

      } else {
        console.log('User not found. Navigating to regsiterSecreen.');
        navigation.navigate('regsiterSecreen', { phoneNumber: nationalNumber, countryCode: countryCode });
      }

    } catch (error) {
      console.error('API or Navigation Error:', error);
      Alert.alert('Error', 'Could not process request. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  
  const IMAGE_DATA = [
    { id: '1', source: require('@/assets/images/emr_marketing.png') },
    { id: '2', source: require('@/assets/images/emracademy.png') },
    { id: '3', source: require('@/assets/images/emrcotton.png') },
    { id: '4', source: require('@/assets/images/emritsolution.png') },
    // Add more images here
  ];
  const renderItem = ({ item }) => (
    <View style={styles.imageContainer}>
      <Image 
        source={item.source} 
        style={styles.image} 
        resizeMode="contain" // Ensures the image fits well without being clipped
      />
    </View>
  );
// -------------------------------------------------------------

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          
          <View style={styles.headerBanner}>
          <Image
                      source={require('@/assets/images/emr_fincancial.png')}
                      style={{width:150, height:60}}
                    />
            <Text style={styles.subtitle}>We Provide you Fincacial Power.</Text>
          </View>
          
          <View style={styles.wrapperContent}>
            <Text style={{ fontSize: 18, color:'#fff', marginTop:20, fontWeight: 'bold', marginBottom: 5, fontFamily: "Figtree_400Regular" }}>Login easily using your mobile number.</Text>
            <Text style={{fontFamily: "Figtree_400Regular",color:'#919EAB'}}>New users will have their accounts created upon access.</Text>
            <Text style={{ fontSize: 16, marginTop: 20, marginBottom: 10, color:'#919EAB', fontFamily: "Figtree_700Bold",}}>Enter Mobile Number</Text>

            <PhoneInput
              ref={phoneInput}
              defaultValue={value}
              defaultCode="IN"
              layout="first"
              onChangeText={setValue}
              onChangeFormattedText={setFormattedValue} 
              containerStyle={{
                width: '100%',
                borderRadius: 5,
                borderWidth: 2,
                borderColor: '#1C252E',
                marginBottom: 10,
                padding: 0,
                height: 50,
                backgroundColor:'#1C252E',
              }}
              textContainerStyle={{
                borderRadius: 5,
                height: 46,
                backgroundColor:'#1C252E',
              }}
              textInputStyle={{
                height: 46,
                fontSize: 16,
                paddingVertical: 0,
                margin: 0,
                color:'#919EAB'
                
              }}
              codeTextStyle={{
                height: 20,
                fontSize: 16,
                color:'#919EAB'
              }}
              flagButtonStyle={{
                width: 60,
                height: 46,
              }}
            />

            <TouchableOpacity
              style={styles.button}
              onPress={handleProceed} 
              disabled={loading} 
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Proceed</Text>
              )}
            </TouchableOpacity>
            <View style={styles.bioContent}>
              <Text style={{color:'#fff', fontSize:18,fontFamily: "Figtree_700Bold", paddingBottom:20}}>Our Sponser</Text>
              <FlatList
        data={IMAGE_DATA}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
      />
              </View>
          </View>
        </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 0,
    marginTop: 0,
    backgroundColor: '#141A21'
  },
  headerBanner: {
    width: '100%',
    height: 200,
    justifyContent: "center",
    alignItems: "center",
    borderBottomColor:'#919EAB1F',
    borderBottomWidth:1
  },
  button: {
    backgroundColor: '#0057ff',
    padding: 10,
    borderRadius: 10,
    alignItems: 'center',
    width: '100%',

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
    fontFamily: "Figtree_400Regular",
    marginTop:10
  },
  wrapperContent:{
    padding:20
  },
  bioContent:{

    borderTopWidth:1,
    marginTop:50,
    borderColor:'#919EAB1F',
    paddingTop:30
  },
  imageContainer: {
    width: 100, 
    height: 70, 
    marginHorizontal: 10,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3.84,
    elevation: 5,
    backgroundColor: '#d1d1d2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '80%', 
    height: '80%',
  },
});

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Image, StyleSheet, View, TouchableOpacity, Text, Animated, ActivityIndicator, TextInput, Modal, Alert, Platform } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import Footer from './Include/footer';
import { useFonts, Figtree_400Regular, Figtree_700Bold } from "@expo-google-fonts/figtree";
import Header from './Include/header';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as DocumentPicker from "expo-document-picker";
import { Picker } from '@react-native-picker/picker';
import { usePlanModal } from './hook/usePlanModal';
import { FontAwesome } from '@expo/vector-icons';
import useUserPlans from './hook/useUserPlans';
import StickyHeader from './Include/stickyHeader';
import { SafeAreaView } from 'react-native-safe-area-context';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

export default function homeScreen() {
  const navigation = useNavigation();
  const scrollY = useRef(new Animated.Value(0)).current;
  const [username, setuserData] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [manualAmount, setManualAmount] = useState('');
  const userId = username.user_id;
  const { userPlans, setUserPlans, loading, error, refreshUserPlans } = useUserPlans(userId);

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

  useFocusEffect(
    useCallback(() => {
      if (userId) {
        refreshUserPlans(); // Re-fetch data when coming back to Home
      }
    }, [userId])
  );

  const {
    visible,
    plans,
    selectedPlan,
    setSelectedPlan,
    planType,
    open,
    close,
  } = usePlanModal();

  const [file, setFile] = useState(null);
  const slideAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: visible ? 1 : 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [visible]);

  const translateY = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [400, 0],
  });

  const pickFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: "image/*" });
      if (result && result.assets && result.assets.length > 0) {
        const fileAsset = result.assets[0];
        setFile({
          uri: fileAsset.uri,
          name: fileAsset.name,
          type: fileAsset.mimeType || "image/jpeg",
        });
      } else if (result.type === "success") {
        setFile({
          uri: result.uri,
          name: result.name,
          type: "image/jpeg",
        });
      }
    } catch (error) {
      console.error("File pick error:", error);
    }
  };



  useEffect(() => {
    const getStoredUser = async () => {
      try {
        const storedUserData = await AsyncStorage.getItem('userSession');
        if (storedUserData !== null) {
          const parsedData = JSON.parse(storedUserData);
          setuserData(parsedData);
        }
      } catch (e) {
        console.error("Failed to fetch stored phone number:", e);
      }
    };
    getStoredUser();
  }, []);

  const [fontsLoaded] = useFonts({
    Figtree_400Regular,
    Figtree_700Bold,
  });

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#141A21" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }


  const handleSubmit = async () => {
    if (!selectedPlan || !file) {
      showMessage('error', 'Please select a plan and upload a screenshot.');
      return;
    }
    setIsLoading(true);
    const formData = new FormData();

    if (planType === "beginner") {
      formData.append("plan_id", selectedPlan.plan_id);
    } else {
      if (!manualAmount) {
        showMessage('error', 'Please enter your amount for Expert Plan.');
        setIsLoading(false);
        return;
      }
      formData.append("principal_amount", manualAmount);
    }

    formData.append("user_id", userId);
    formData.append("payment_screenshot", {
      uri: file.uri,
      name: file.name || "screenshot.jpg",
      type: "image/jpeg",
    });

    const url =
      planType === "beginner"
        ? "https://www.emrfinancial.in/api/biginner_plan.php?action=join_beginner_plan"
        : "https://www.emrfinancial.in/api/biginner_plan.php?action=join_expert_plan";

    try {
      const response = await fetch(url, {
        method: "POST",
        body: formData,
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      const result = await response.json();
      if (result.success) {
        showMessage('success', 'Plan joined successfully!');
        close();
        setFile(null);
        refreshUserPlans();
      } else {
        showMessage('error', result.message || 'Something went wrong!');
      }
    } catch (error) {
      showMessage('error', error || 'Network error while submitting the plan!');
    }
    finally {
      setIsLoading(false); // 👈 Stop loading
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#141A21' }}>
        <ActivityIndicator color="#0078DD" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: 'red' }}>Failed to load plans.</Text>
      </View>
    );
  }

  const handleDeletePlan = async (investmentId) => {
    Alert.alert(
      'Confirm Deletion',
      'Are you sure you want to delete this plan?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await fetch(
                `https://www.emrfinancial.in/api/biginner_plan.php?action=delete_user_plan&investment_id=${investmentId}&user_id=${userId}`,
                { method: 'DELETE' }
              );
              const result = await response.json();

              if (result.success) {
                // alert('Plan deleted successfully!');
                setUserPlans((prevPlans) =>
                  prevPlans.filter((plan) => plan.investment_id !== investmentId)
                );
                refreshUserPlans();
              } else {
                showMessage('error', result.message || 'Failed to delete plan.');
              }
            } catch (error) {
              showMessage('error', error || 'Network error while deleting plan.');
            }
          },
        },
      ]
    );
  };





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

        <View style={styles.content}>
          <LinearGradient
            colors={['#1C252E', '#1C252E']}
            style={styles.StalyeBox}
          >
            <View style={{ flexDirection: 'row', paddingTop: 10, borderBottomColor: '#919EAB1F', borderBottomWidth: 1, marginBottom: 20, paddingBottom: 20 }}>
              <Text style={{ fontSize: 18, color: '#fff', fontFamily: "Figtree_700Bold" }}>EMR Financial Plan</Text>
            </View>
            <View style={styles.payList}>
              <View style={styles.paylistBox}>
                <TouchableOpacity onPress={() => open('beginner')}>
                  <View style={styles.imageAlign}>
                    <Image
                      source={require("@/assets/images/icon/biginner.png")} style={styles.payIcon}
                    />
                  </View>
                  <Text style={styles.styleTextRecharge}>Bigining Plan</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.paylistBox}>
                <TouchableOpacity onPress={() => open('expert')}>
                  <View style={styles.imageAlign}>
                    <Image
                      source={require("@/assets/images/icon/expert.png")}
                      style={styles.payIcon}
                    />

                  </View>
                  <Text style={styles.styleTextRecharge}>Expert Plan</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.paylistBox}>
                <TouchableOpacity>
                  <View style={styles.imageAlign}><Image
                    source={require('@/assets/images/icon/explore.png')} // Ensure the path is correct
                    style={styles.payIcon}
                  /></View>

                  <Text style={styles.styleTextRecharge}>Explore Plan</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.paylistBox}>
                <TouchableOpacity>
                  <View style={styles.imageAlign}><Image
                    source={require('@/assets/images/icon/pioneer.png')} // Ensure the path is correct
                    style={styles.payIcon}
                  /></View>

                  <Text style={styles.styleTextRecharge}>Pioneer Plan</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.paylistBox}>
                <TouchableOpacity>
                  <View style={styles.imageAlign}><Image
                    source={require('@/assets/images/icon/challenger.png')} // Ensure the path is correct
                    style={styles.payIcon}
                  /></View>

                  <Text style={styles.styleTextRecharge}>Challenger Plan</Text>
                </TouchableOpacity>
              </View>
            </View>
            <View style={{ marginTop: 20 }}>
              <Text style={{ fontFamily: "Figtree_700Bold", color: '#fff', fontSize: 14 }}>Activity Plan</Text>



              {message ? (
                <View style={[
                  styles.messageBox,
                  messageType === 'success' ? styles.successBox : styles.errorBox
                ]}>
                  <Text style={styles.messageText}>{message}</Text>
                </View>
              ) : null}
              <View style={{ marginTop: 20, padding: 10 }}>
                <TouchableOpacity style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ color: '#0078DD', fontWeight: 'bold' }}>Plan Name</Text>
                  <Text style={{ color: '#0078DD', fontWeight: 'bold' }}>Amount</Text>
                  <Text style={{ color: '#0078DD', fontWeight: 'bold' }}>Plan type</Text>
                  <Text style={{ color: '#0078DD', fontWeight: 'bold' }}>Get Profit</Text>
                </TouchableOpacity>
              </View>
              {userPlans.map((plan, index) => (
                <View
                  key={plan.investment_id}
                  style={{
                    backgroundColor: index % 2 === 0 ? '#141A21' : 'transparent',
                    padding: 10,
                  }}
                >
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 }}>
                    <Text style={{ color: '#fff' }}>
                      {plan.expert_plan_name || plan.beginner_plan_name || 'N/A'}
                    </Text>
                    <Text style={{ color: '#fff' }}>{plan.principal_amount}</Text>
                    <Text style={{ color: '#fff' }}>{plan.plan_type}</Text>
                    {plan.plan_type === 'BEGINNER' ? (
                      <Text style={{ color: '#fff' }}>{plan.monthly_profit}</Text>
                    ) : (
                      <Text style={{ color: '#ccc' }}>{plan.profit_percentage}%</Text>
                    )}



                  </View>

                  {plan.is_active === 0 ? (
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                      <Text style={{
                        backgroundColor: '#aa6800', // orange-like background
                        color: '#333',
                        paddingVertical: 0,
                        paddingHorizontal: 5,
                        borderRadius: 3,
                        fontWeight: '600',
                        textAlign: 'center', marginTop: 5, height: 20
                      }}>Pending</Text>
                      <TouchableOpacity onPress={() => handleDeletePlan(plan.investment_id)}>
                        <FontAwesome name="trash" size={18} style={{ color: '#fff', marginTop: 4, backgroundColor: '#6e0606', padding: 5, borderRadius: 3 }} />
                      </TouchableOpacity>
                    </View>

                  ) : (
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                      <Text style={{
                        backgroundColor: '#356902', // orange-like background
                        color: '#000',
                        paddingVertical: 0,
                        paddingHorizontal: 5,
                        borderRadius: 3,
                        fontWeight: '600',
                        textAlign: 'center', marginTop: 5, height: 20
                      }}>Approved</Text>
                      <View>
                        <Text style={{ color: '#919EAB', fontFamily: "Figtree_400Regular" }}>Start Date</Text>
                        <Text style={{ color: '#3c9ecd', fontSize: 12, fontFamily: "Figtree_400Regular" }}>{plan.start_date}</Text>
                      </View>

                      <View>
                        <Text style={{ color: '#919EAB', fontFamily: "Figtree_400Regular" }}>End Date</Text>
                        <Text style={{ color: '#3c9ecd', fontSize: 12, fontFamily: "Figtree_400Regular" }}>{plan.maturity_date}</Text>
                      </View>
                      <TouchableOpacity
                        onPress={() => navigation.navigate('MonthlyIncomeScreen', {
                          userId: userId,
                          investmentId: plan.investment_id
                        })}
                      >



                        <Text style={{
                          color: '#333',
                          backgroundColor: '#0078DD',
                          fontWeight: 'bold',
                          padding: 10,
                          color: '#fff',
                          borderRadius: 5
                        }}>Details</Text></TouchableOpacity>
                    </View>
                  )}
                </View>
              ))}

              {userPlans.length === 0 && !loading && (
                <Text style={{ color: '#888', textAlign: 'center', marginTop: 10 }}>
                  No plans found
                </Text>
              )}

            </View>


          </LinearGradient>
        </View>
      </Animated.ScrollView>

      <Modal transparent visible={visible} animationType="none">
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' }}>

          <TouchableOpacity
            style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' }}
            activeOpacity={1}
            onPress={close}
          >
            <Animated.View
              style={{
                position: 'absolute',
                bottom: 0,
                width: '100%',
                backgroundColor: '#011421',
                borderTopLeftRadius: 20,
                borderTopRightRadius: 20,
                padding: 20,
                transform: [{ translateY }],
                maxHeight: '85%',
              }}
            >

              <KeyboardAwareScrollView
                enableOnAndroid
                extraScrollHeight={100} // moves view up nicely
                keyboardShouldPersistTaps="handled"
              >
                <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 10, color: '#919EAB' }}>
                  {planType === 'beginner' ? 'Beginner Plan' : 'Expert Plan'}
                </Text>
                {message ? (
                  <View style={[
                    styles.messageBox,
                    messageType === 'success' ? styles.successBox : styles.errorBox
                  ]}>
                    <Text style={styles.messageText}>{message}</Text>
                  </View>
                ) : null}
                {/* File Upload */}
                <TouchableOpacity
                  style={{
                    borderWidth: 1,
                    borderColor: '#1C252E',
                    backgroundColor: '#1C252E',
                    padding: 10,
                    borderRadius: 5,
                    marginBottom: 15,
                    flexDirection: 'row',
                    justifyContent: 'space-between'
                  }}
                  onPress={pickFile}
                >
                  <Text style={{ color: '#919EAB' }}>{file ? file.name : 'Upload Payment Screenshot'}</Text>
                  <FontAwesome name="cloud-upload" size={18} style={{ color: '#919EAB' }} />
                </TouchableOpacity>

                {/* Plan Dropdown */}
                <View style={{
                  borderWidth: 1,
                  borderColor: '#1C252E',
                  backgroundColor: '#1C252E',
                  borderRadius: 5,
                  marginBottom: 15,
                  overflow: 'hidden'
                }}>
                  <Picker
                    selectedValue={
                      planType === 'beginner'
                        ? selectedPlan?.plan_id || ''
                        : selectedPlan?.expert_plan_id || ''
                    }
                    onValueChange={(value) => {
                      if (planType === 'beginner') {
                        const plan = plans.find((p) => p.plan_id === value);
                        setSelectedPlan(plan);
                      } else {
                        // const plan = plans.find((p) => p.min_amount <= value && (!p.max_amount || value <= p.max_amount));
                        const plan = plans.find((p) => p.expert_plan_id === value);
                        setSelectedPlan(plan);
                      }
                    }}
                    dropdownIconColor="#919EAB"
                    style={{ borderWidth: 1, color: '#919EAB', height: 50, borderColor: '#ccc', padding: 0, marginBottom: 15 }}
                  >
                    <Picker.Item label="Select Plan" value="" />
                    {plans.map((plan) =>
                      planType === 'beginner' ? (
                        <Picker.Item
                          key={plan.plan_id}
                          label={`${plan.plan_name} - ₹${plan.amount}`}
                          value={plan.plan_id}
                        />
                      ) : (
                        <Picker.Item
                          key={plan.expert_plan_id}
                          label={`${plan.plan_name}`}
                          value={plan.expert_plan_id}
                        />
                      )
                    )}
                  </Picker>
                </View>

                {selectedPlan && (
                  <View
                    style={{
                      padding: 10,
                      marginBottom: 15,

                      borderColor: '#1C252E',
                      backgroundColor: '#1C252E',
                    }}
                  >
                    {planType === 'beginner' ? (
                      <>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                          <Text style={{ color: '#0078DD', fontWeight: 'bold' }}>Amount</Text>
                          <Text style={{ color: '#0078DD', fontWeight: 'bold' }}>Monthly Profit</Text>
                          <Text style={{ color: '#0078DD', fontWeight: 'bold' }}>Duration</Text>
                        </View>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                          <Text style={{ color: '#919EAB' }}>₹{selectedPlan.amount}</Text>
                          <Text style={{ color: '#919EAB' }}>₹{selectedPlan.monthly_profit}</Text>
                          <Text style={{ color: '#919EAB' }}>{selectedPlan.duration_months} months</Text>
                        </View>
                      </>
                    ) : (
                      <>

                        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                          <Text style={{ color: '#0078DD', fontWeight: 'bold' }}>Amount(min - Max)</Text>
                          <Text style={{ color: '#0078DD', fontWeight: 'bold' }}>Profit Percentage</Text>
                          <Text style={{ color: '#0078DD', fontWeight: 'bold' }}>Duration</Text>
                        </View>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                          <Text style={{ color: '#919EAB' }}>₹{selectedPlan.min_amount} - {selectedPlan.max_amount}</Text>
                          <Text style={{ color: '#919EAB' }}>₹{selectedPlan.profit_percentage}</Text>
                          <Text style={{ color: '#919EAB' }}>{selectedPlan.duration_months} months</Text>
                        </View>

                        <TextInput
                          style={{
                            borderWidth: 1,
                            borderColor: '#2E3A46',
                            backgroundColor: '#0D1B24',
                            color: '#fff',
                            borderRadius: 5,
                            padding: 10,
                            marginTop: 15,
                          }}
                          placeholder="Enter your amount"
                          placeholderTextColor="#919EAB"
                          keyboardType="numeric"
                          value={manualAmount}
                          onChangeText={setManualAmount}
                        />
                      </>
                    )}
                  </View>
                )}

                {/* Proceed Button */}
                <SafeAreaView style={{ backgroundColor: '#011421' }}>
                  <TouchableOpacity
                    style={[styles.button, isLoading && { opacity: 0.7 }]}
                    onPress={handleSubmit}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <ActivityIndicator size="small" color="#fff" />
                    ) : (
                      <Text style={styles.buttonText}>Proceed</Text>
                    )}
                  </TouchableOpacity>
                </SafeAreaView>
              </KeyboardAwareScrollView>
            </Animated.View>
          </TouchableOpacity>

        </View>
      </Modal>


      <Footer />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 0,
    marginTop: 0,
    backgroundColor: '#141A21'
  },
  content: {
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
  },
  StalyeBox: {
    backgroundColor: '#fff',
    borderRadius: 16,
    width: '95%',
    alignSelf: 'center',
    padding: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.9,
    shadowRadius: 1,
    elevation: 1,
    marginBottom: 30,
    paddingBottom: 20
  },
  payIcon: {
    width: 40,
    height: undefined,
    aspectRatio: 1,
  },
  payList: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    flex: 1,
  },
  paylistBox: {
    width: '30%',
    marginLeft: '1%',
    marginRight: '2%',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 30
  },
  imageAlign: {
    backgroundColor: '#141A21',
    width: 72,
    height: 72,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
    marginLeft: 5
  },
  styleTextRecharge: {
    textAlign: 'center',
    marginTop: 7,
    fontWeight: '500',
    fontFamily: "Figtree_700Bold",
    fontSize: 14,
    color: '#919EAB'
  },
  wrapperTopup: {
    backgroundColor: '#F2F4F7',
    borderRadius: 8,
    paddingTop: 15,
    paddingLeft: 15,
    paddingRight: 15,
    paddingBottom: 5,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between'
  },
  topUprechage: {
    width: 99,
    height: 57,
    backgroundColor: '#ffffff',
    padding: 10,
    gap: 4,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10
  },
  button: {
    backgroundColor: '#0057ff',
    padding: 10,
    borderRadius: 10,
    alignItems: 'center',
    width: '100%',
    marginTop: 20,
    marginBottom: 20
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: "Figtree_700Bold",
  },
  messageBox: {
    marginTop: 15,
    padding: 10,
    borderRadius: 8,
    alignItems: 'center', marginBottom: 10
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

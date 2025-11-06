import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, ActivityIndicator, Alert } from 'react-native';
import { useNavigation, DrawerActions, useRoute } from '@react-navigation/native';
import { FontAwesome } from '@expo/vector-icons';
import { useFonts, Figtree_400Regular, Figtree_700Bold } from "@expo-google-fonts/figtree";
import AsyncStorage from '@react-native-async-storage/async-storage';
import useProfileData from '../hook/useProfileData';
import * as ImagePicker from 'expo-image-picker';

export default function Header() {
  const navigation = useNavigation();
  const route = useRoute();
  const [username, setuserData] = useState('');
  const { profileData, loading, error, refetch } = useProfileData(); // add refetch if available
  const [uploading, setUploading] = useState(false);
  const [incomeInfo, setIncomeInfo] = useState({
    total_gross_income: 0,
    total_available_income: 0,
  });
  const [loadingIncome, setLoadingIncome] = useState(true);

  // Fetch user data
  useEffect(() => {
    const getStoredUser = async () => {
      try {
        const storedUserData = await AsyncStorage.getItem('userSession');
        if (storedUserData !== null) {
          const parsedData = JSON.parse(storedUserData);
          setuserData(parsedData);
          fetchIncomeInfo(parsedData.user_id);
        }
      } catch (e) {
        console.error("Failed to fetch stored phone number:", e);
      }
    };
    getStoredUser();
  }, []);

  // Fetch income info from API
  const fetchIncomeInfo = async (userId) => {
    try {
      const response = await fetch(`https://www.emrfinancial.in/api/biginner_plan.php?action=get_income_info&user_id=${userId}`);
      const json = await response.json();
      if (json.success && json.data) {
        setIncomeInfo(json.data);
      }
    } catch (error) {
      console.error("Failed to fetch income info:", error);
    } finally {
      setLoadingIncome(false);
    }
  };

  // 📸 Handle Profile Image Upload
  const handleImagePick = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("Permission required", "Please allow access to photo library.");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      if (!result.canceled) {
        const imageUri = result.assets[0].uri;
        await uploadProfilePhoto(imageUri);
      }
    } catch (error) {
      console.error("Image pick error:", error);
    }
  };

  // 📤 Upload photo to API
  const uploadProfilePhoto = async (uri) => {
    try {
      setUploading(true);
      const formData = new FormData();
      formData.append("photo", {
        uri,
        name: `photo_${username.user_id}.jpg`,
        type: "image/jpeg",
      });

      const response = await fetch(`https://www.emrfinancial.in/api/profile.php?action=update_photo&user_id=${username.user_id}`, {
        method: "POST",
        body: formData,
        headers: { "Content-Type": "multipart/form-data" },
      });

      const json = await response.json();
      if (json.status === "success") {
        Alert.alert("Success", "Photo updated successfully!");
        if (refetch) refetch(); // refresh profile data
      } else {
        Alert.alert("Error", json.message || "Failed to update photo.");
      }
    } catch (error) {
      console.error("Upload error:", error);
      Alert.alert("Error", "Something went wrong during upload.");
    } finally {
      setUploading(false);
    }
  };

  if (loading || loadingIncome || uploading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#0078DD" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text style={{ color: "red" }}>{error}</Text>
      </View>
    );
  }

  const profileImageUrl = profileData?.photo
    ? `https://www.emrfinancial.in/api/${profileData.photo}`
    : null;

  return (
    <View style={styles.parallaxHeader}>
      <View style={{ alignItems: 'center' }}>
        {/* Profile Picture with Edit Option */}
        <TouchableOpacity onPress={handleImagePick} style={styles.profileWrapper}>
          {profileImageUrl ? (
            <Image source={{ uri: profileImageUrl }} style={styles.profileImage} />
          ) : (
            <View style={styles.profilePlaceholder}>
              <FontAwesome name="user-o" size={25} color="#fff" />
            </View>
          )}
          <View style={styles.editIcon}>
            <FontAwesome name="camera" size={14} color="#fff" />
          </View>
        </TouchableOpacity>

        <View style={{ alignItems: 'center', marginTop: 0 }}>
          <Text style={{ fontFamily: "Figtree_700Bold", color: '#fff', fontSize: 20 }}>Hello, {profileData?.fullname}</Text>
         
        </View>

        {/* Wallet Balance */}
        <View style={styles.walletContainer}>
          <Text style={styles.walletLabel}>Wallet:</Text>
          <Text style={styles.walletValue}>₹ {username?.wallet_balance || 0}</Text>
        </View>

        {/* Income Info */}
        <View style={styles.incomeContainer}>
          <View style={styles.incomeBox}>
            <Text style={styles.incomeLabel}>Gross Income</Text>
            <Text style={styles.incomeValue}>₹ {incomeInfo.total_gross_income}</Text>
          </View>
          <View style={styles.incomeBox}>
            <Text style={styles.incomeLabel}>Available Income</Text>
            <Text style={styles.incomeValue}>₹ {incomeInfo.total_available_income}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  parallaxHeader: {
    height: 300,
    overflow: 'hidden',
    padding: 10,
    backgroundColor: '#020036',
    paddingTop:75
  },
  belIcon: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  belFont: {
    backgroundColor: '#3c3c3c',
    height: 40,
    width: 40,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 30
  },
  profileWrapper: {
    position: 'relative',
    width: 80,
    height: 80,
  },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: '#00FFAA',
  },
  profilePlaceholder: {
    width: 80,
    height: 80,
    backgroundColor: '#3c3c3c',
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  editIcon: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    backgroundColor: '#0078DD',
    borderRadius: 10,
    padding: 4,
  },
  walletContainer: {
    flexDirection: 'row',
    backgroundColor: '#1C252E',
    paddingVertical: 6,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginTop: 12,
  },
  walletLabel: {
    fontFamily: "Figtree_700Bold",
    color: '#0078DD',
    fontSize: 15,
  },
  walletValue: {
    fontFamily: "Figtree_700Bold",
    color: '#00FFAA',
    fontSize: 15,
    marginLeft: 10,
  },
  incomeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '85%',
    marginTop: 10,
  },
  incomeBox: {
    backgroundColor: '#1C252E',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 10,
    alignItems: 'center',
    width: '47%',
  },
  incomeLabel: {
    color: '#999',
    fontFamily: "Figtree_400Regular",
    fontSize: 13,
  },
  incomeValue: {
    color: '#fff',
    fontFamily: "Figtree_700Bold",
    fontSize: 16,
    marginTop: 5,
  },
});

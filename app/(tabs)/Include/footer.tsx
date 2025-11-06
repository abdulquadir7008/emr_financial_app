import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet,Image,Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { FontAwesome } from '@expo/vector-icons';
import { useFonts, Figtree_400Regular, Figtree_700Bold } from "@expo-google-fonts/figtree";

export default function Footer() {
  const navigation = useNavigation();
    return (
    <View>
    

      {/* Footer Menu */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.footerButton} onPress={() => navigation.navigate('homeScreen')}>
        <FontAwesome name="home" size={18} style={{ color: '#919EAB' }} />
          <Text style={styles.footerText}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.footerButton} onPress={() => navigation.navigate('AboutPlanScreen')}>
        <FontAwesome name="ticket" size={18} style={{ color: '#919EAB' }} />
          <Text style={styles.footerText}>About Plan</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.footerButton} onPress={() => navigation.navigate('walletScreen')}>
        <FontAwesome name="credit-card" size={18} style={{ color: '#919EAB' }} />
          <Text style={styles.footerText}>Wallet</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.footerButton} onPress={() => navigation.navigate('TransactionHistory')}>
        <FontAwesome name="history" size={18} style={{ color: '#919EAB' }} />
          <Text style={styles.footerText}>History</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.footerButton} onPress={() => navigation.navigate('profileScreen')}>
        <FontAwesome name="user" size={18} style={{ color: '#919EAB' }} />
          <Text style={styles.footerText}>Profile</Text>
        </TouchableOpacity>
      </View>
    </View>
    );
}

const styles = StyleSheet.create({
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        backgroundColor: '#000',
        paddingVertical: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1, 
        shadowRadius: 3, 
        elevation: 3,
        paddingBottom: Platform.select({
          ios: 25, // Extra space for iPhone home indicator
          android: 50,
      }),
      },
    footerButton: {
        alignItems: 'center',
    },
    footerText: {
        fontSize: 12,
        color:'#919EAB'
    },
    payIcon: {
        width: 20,
        height: undefined, // Remove fixed height
        aspectRatio: 1
      }
});

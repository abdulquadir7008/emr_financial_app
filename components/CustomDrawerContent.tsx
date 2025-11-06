import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Link } from 'expo-router';

export default function CustomDrawerContent() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Menu</Text>
      
      {/* Only show the links you want */}
      <Link href="/(tabs)/homeScreen" asChild>
        <TouchableOpacity style={styles.menuItem}>
          <Text>Home</Text>
        </TouchableOpacity>
      </Link>

      <Link href="/(tabs)/verifyPassword" asChild>
        <TouchableOpacity style={styles.menuItem}>
          <Text>Profile</Text>
        </TouchableOpacity>
      </Link>

      {/* Add more custom links as needed */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 40,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  menuItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
});
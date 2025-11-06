// components/CustomDrawer.tsx
import { DrawerContentScrollView, DrawerItem } from '@react-navigation/drawer';
import { View, Text } from 'react-native';

export function CustomDrawerContent(props: any) {
  return (
    <DrawerContentScrollView {...props}>
      <View style={{ padding: 20 }}>
        <Text style={{ fontSize: 20, marginBottom: 20 }}>Menu</Text>
        <DrawerItem
          label="Home"
          onPress={() => props.navigation.navigate('(tabs)')}
        />
       
      </View>
    </DrawerContentScrollView>
  );
}
import React, { useRef } from 'react';
import { View, TouchableOpacity, StyleSheet, Image, Animated } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';

export default function StickyHeader({ scrollY }) {
  const scale = scrollY
    ? scrollY.interpolate({
        inputRange: [0, 100],
        outputRange: [1, 0.95], // slightly shrink
        extrapolate: 'clamp',
      })
    : 1;

  const opacity = scrollY
    ? scrollY.interpolate({
        inputRange: [0, 100],
        outputRange: [1, 0.9], // subtle fade
        extrapolate: 'clamp',
      })
    : 1;

  return (
    <Animated.View style={[styles.stickyHeader, { transform: [{ scale }], opacity }]}>
      {/* Logo */}
      <Image
        source={require('@/assets/images/emr_fincancial.png')}
        style={styles.logo}
        resizeMode="contain"
      />

      {/* Bell Icon */}
      <TouchableOpacity style={styles.bellButton}>
        <FontAwesome name="bell-o" size={18} color="#fff" />
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  stickyHeader: {
    position: 'absolute',
    top: -2,
    left: 0,
    right: 0,
    zIndex: 999,
    backgroundColor: '#020036',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingTop: 25,
    height: 75,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    elevation: 5, // Android shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
  },
  logo: {
    width: 80,
    height: 35,
  },
  bellButton: {
    backgroundColor: '#3c3c3c',
    height: 40,
    width: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 30,
  },
});

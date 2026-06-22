import React, { useState } from 'react';
import { StyleSheet, View, SafeAreaView, StatusBar, TouchableOpacity, Text } from 'react-native';
import { THEMES } from './src/theme/colors';

// Import Screens
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import PhoneAuthScreen from './src/screens/PhoneAuthScreen';
import BookingDashboardScreen from './src/screens/BookingDashboardScreen';
import TripTrackingScreen from './src/screens/TripTrackingScreen';
import InvoiceScreen from './src/screens/InvoiceScreen';
import BookingHistoryScreen from './src/screens/BookingHistoryScreen';
import RiderProfileScreen from './src/screens/RiderProfileScreen';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('login');
  const [userPhone, setUserPhone] = useState('');
  const [activeBookingId, setActiveBookingId] = useState(null);
  const [themeName, setThemeName] = useState('white');

  const themeColors = THEMES[themeName];
  const styles = getStyles(themeColors, themeName);

  const handleNavigate = (screenName) => {
    setCurrentScreen(screenName);
  };

  const handleLoginSuccess = (phoneOrEmail) => {
    setUserPhone(phoneOrEmail);
    setCurrentScreen('dashboard');
  };

  const handleVerificationSuccess = (phoneNumber) => {
    setUserPhone(phoneNumber);
    setCurrentScreen('dashboard');
  };

  const handleRegisterSuccess = (profile) => {
    setUserPhone(profile.phone);
    setCurrentScreen('dashboard');
  };

  const handleTripStart = (bookingId) => {
    setActiveBookingId(bookingId);
    setCurrentScreen('tracking');
  };

  const handleTripComplete = (bookingId) => {
    setActiveBookingId(bookingId);
    setCurrentScreen('invoice');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle={themeName === 'gold' ? 'light-content' : 'dark-content'} backgroundColor={themeColors.background} />
      
      {/* Universal Theme Bar */}
      {currentScreen !== 'login' && currentScreen !== 'register' && currentScreen !== 'phone_auth' && (
        <View style={styles.themeBar}>
          <Text style={styles.themeBarText}>Theme settings:</Text>
          <View style={styles.themeSelector}>
            <TouchableOpacity 
              onPress={() => setThemeName('white')} 
              style={[styles.themeDot, { backgroundColor: '#ffffff' }, themeName === 'white' && styles.themeDotActiveWhite]} 
              title="Default White"
            />
            <TouchableOpacity 
              onPress={() => setThemeName('lavender')} 
              style={[styles.themeDot, { backgroundColor: '#e9d5ff' }, themeName === 'lavender' && styles.themeDotActiveLavender]} 
              title="Lavender"
            />
            <TouchableOpacity 
              onPress={() => setThemeName('gold')} 
              style={[styles.themeDot, { backgroundColor: '#fbbf24' }, themeName === 'gold' && styles.themeDotActiveGold]} 
              title="Gold"
            />
          </View>
        </View>
      )}

      <View style={styles.content}>
        {currentScreen === 'login' && (
          <LoginScreen 
            onNavigate={handleNavigate} 
            onLoginSuccess={handleLoginSuccess}
            themeColors={themeColors}
          />
        )}
        {currentScreen === 'register' && (
          <RegisterScreen 
            onNavigate={handleNavigate} 
            onRegisterSuccess={handleRegisterSuccess}
            themeColors={themeColors}
          />
        )}
        {currentScreen === 'phone_auth' && (
          <PhoneAuthScreen 
            onNavigate={handleNavigate} 
            onVerificationSuccess={handleVerificationSuccess}
            themeColors={themeColors}
          />
        )}
        {currentScreen === 'dashboard' && (
          <BookingDashboardScreen 
            userPhone={userPhone} 
            onNavigate={handleNavigate} 
            onTripStart={handleTripStart}
            themeColors={themeColors}
          />
        )}
        {currentScreen === 'history' && (
          <BookingHistoryScreen 
            userPhone={userPhone} 
            onNavigate={handleNavigate} 
            onTrackRide={handleTripStart}
            onViewInvoice={handleTripComplete}
            themeColors={themeColors}
          />
        )}
        {currentScreen === 'profile' && (
          <RiderProfileScreen 
            userPhone={userPhone} 
            onNavigate={handleNavigate} 
            onProfileUpdate={setUserPhone}
            themeColors={themeColors}
          />
        )}
        {currentScreen === 'tracking' && (
          <TripTrackingScreen 
            bookingId={activeBookingId} 
            onNavigate={handleNavigate} 
            onTripComplete={handleTripComplete}
            themeColors={themeColors}
          />
        )}
        {currentScreen === 'invoice' && (
          <InvoiceScreen 
            bookingId={activeBookingId} 
            onNavigate={handleNavigate}
            themeColors={themeColors}
          />
        )}
      </View>

      {/* Bottom Tab Navigation Bar */}
      {(currentScreen === 'dashboard' || currentScreen === 'history' || currentScreen === 'profile') && (
        <View style={styles.bottomTabBar}>
          <TouchableOpacity 
            style={[styles.tabBarItem, currentScreen === 'dashboard' && styles.tabBarItemActive]} 
            onPress={() => handleNavigate('dashboard')}
          >
            <Text style={[styles.tabBarIcon, currentScreen === 'dashboard' && styles.tabBarIconActive]}>🚕</Text>
            <Text style={[styles.tabBarLabel, currentScreen === 'dashboard' && styles.tabBarLabelActive]}>Book Ride</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tabBarItem, currentScreen === 'history' && styles.tabBarItemActive]} 
            onPress={() => handleNavigate('history')}
          >
            <Text style={[styles.tabBarIcon, currentScreen === 'history' && styles.tabBarIconActive]}>📜</Text>
            <Text style={[styles.tabBarLabel, currentScreen === 'history' && styles.tabBarLabelActive]}>My Trips</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tabBarItem, currentScreen === 'profile' && styles.tabBarItemActive]} 
            onPress={() => handleNavigate('profile')}
          >
            <Text style={[styles.tabBarIcon, currentScreen === 'profile' && styles.tabBarIconActive]}>👤</Text>
            <Text style={[styles.tabBarLabel, currentScreen === 'profile' && styles.tabBarLabelActive]}>Profile</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const getStyles = (COLORS, themeName) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flex: 1,
  },
  themeBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: COLORS.card,
    borderBottomWidth: 1,
    borderColor: COLORS.border,
  },
  themeBarText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  themeSelector: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  themeDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  themeDotActiveWhite: {
    borderColor: '#2563eb',
    borderWidth: 2.5,
  },
  themeDotActiveLavender: {
    borderColor: '#7c3aed',
    borderWidth: 2.5,
  },
  themeDotActiveGold: {
    borderColor: '#d4af37',
    borderWidth: 2.5,
  },
  bottomTabBar: {
    flexDirection: 'row',
    height: 64,
    backgroundColor: COLORS.card,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingBottom: 5,
    paddingTop: 5,
    shadowColor: COLORS.shadowColor,
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 8,
  },
  tabBarItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBarItemActive: {
    // Active style wrapper if needed
  },
  tabBarIcon: {
    fontSize: 20,
    opacity: 0.4,
  },
  tabBarIconActive: {
    opacity: 1.0,
  },
  tabBarLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginTop: 2,
  },
  tabBarLabelActive: {
    color: COLORS.primary,
  },
});

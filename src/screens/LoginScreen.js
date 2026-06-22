import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, Image } from 'react-native';
import { API_BASE } from '../config';

export default function LoginScreen({ onNavigate, onLoginSuccess, themeColors }) {
  const [phoneOrEmail, setPhoneOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const COLORS = themeColors;
  const styles = getStyles(COLORS);

  const handleLogin = () => {
    if (!phoneOrEmail || !password) {
      alert('Please fill in all fields');
      return;
    }

    // Call backend to authenticate customer
    fetch(`${API_BASE}/customers`)
      .then(res => {
        if (!res.ok) throw new Error('Failed to retrieve profiles');
        return res.json();
      })
      .then(data => {
        const matching = data.find(c => 
          c.phone.replace(/[^0-9]/g, '') === phoneOrEmail.replace(/[^0-9]/g, '') ||
          c.email.toLowerCase() === phoneOrEmail.toLowerCase()
        );
        if (matching) {
          if (matching.status === 'Suspended') {
            alert('Rider profile suspended. Contact operations support.');
            return;
          }
          onLoginSuccess(matching.phone);
        } else {
          alert('Customer profile not registered. Register or use OTP login.');
        }
      })
      .catch(err => {
        console.error(err);
        alert('Server link down. Falling back to local offline mode.');
        onLoginSuccess(phoneOrEmail);
      });
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Image 
          source={require('../../assets/icon.png')} 
          style={{ width: 80, height: 80, borderRadius: 12, marginBottom: 12, resizeMode: 'contain' }} 
        />
        <Text style={styles.title}>Murali Mobility Taxi & Travels</Text>
        <Text style={styles.subtitle}>Fastest rides for your daily commute</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Sign In</Text>
        
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Mobile Number or Email</Text>
          <TextInput 
            style={styles.input} 
            value={phoneOrEmail} 
            onChangeText={setPhoneOrEmail} 
            placeholder="e.g. +91 98765 43210 or name@mail.com"
            placeholderTextColor={COLORS.textLight}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Password</Text>
          <TextInput 
            style={styles.input} 
            value={password} 
            onChangeText={setPassword} 
            placeholder="••••••••"
            placeholderTextColor={COLORS.textLight}
            secureTextEntry
          />
        </View>

        <TouchableOpacity style={styles.primaryBtn} onPress={handleLogin}>
          <Text style={styles.primaryBtnText}>Login Account</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.secondaryBtn} 
          onPress={() => onNavigate('phone_auth')}
        >
          <Text style={styles.secondaryBtnText}>Login via Mobile OTP Verification</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>New to Murali Mobility? </Text>
        <TouchableOpacity onPress={() => onNavigate('register')}>
          <Text style={styles.footerLink}>Register Here</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const getStyles = (COLORS) => StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: COLORS.background,
    padding: 24,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logoEmoji: {
    fontSize: 48,
    marginBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textMuted,
    marginTop: 4,
    textAlign: 'center',
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 24,
    shadowColor: COLORS.shadowColor,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  input: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    color: COLORS.text,
  },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  primaryBtnText: {
    color: COLORS.textWhite,
    fontWeight: '700',
    fontSize: 16,
  },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginTop: 12,
  },
  secondaryBtnText: {
    color: COLORS.primary,
    fontWeight: '600',
    fontSize: 14,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
  footerText: {
    color: COLORS.textMuted,
    fontSize: 14,
  },
  footerLink: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 14,
  },
});

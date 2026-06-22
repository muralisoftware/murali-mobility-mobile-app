import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, Image } from 'react-native';
import { API_BASE } from '../config';

export default function PhoneAuthScreen({ onNavigate, onVerificationSuccess, themeColors }) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [timer, setTimer] = useState(30);
  const COLORS = themeColors;
  const styles = getStyles(COLORS);

  useEffect(() => {
    let interval;
    if (otpSent && timer > 0) {
      interval = setInterval(() => {
        setTimer(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [otpSent, timer]);

  const handleSendOTP = () => {
    if (!phoneNumber || phoneNumber.length < 10) {
      alert('Please enter a valid mobile number');
      return;
    }
    setOtpSent(true);
    setTimer(30);
  };

  const handleVerifyOTP = () => {
    if (otpCode.length !== 4) {
      alert('Please enter the 4-digit verification code');
      return;
    }
    
    if (otpCode === '1234') {
      // Connect to API to check if customer exists, else auto-register
      fetch(`${API_BASE}/customers`)
        .then(res => res.json())
        .then(data => {
          const matching = data.find(c => c.phone.replace(/[^0-9]/g, '') === phoneNumber.replace(/[^0-9]/g, ''));
          if (matching) {
            onVerificationSuccess(matching.phone);
          } else {
            // Auto register a skeleton customer profile
            const signupPayload = {
              name: `Rider ${phoneNumber.substring(phoneNumber.length - 4)}`,
              email: `rider-${phoneNumber}@muralimobility.com`,
              phone: phoneNumber
            };
            fetch(`${API_BASE}/customers`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(signupPayload)
            })
              .then(res => res.json())
              .then(newCust => {
                alert('Verification complete! Skeleton account created.');
                onVerificationSuccess(newCust.phone);
              })
              .catch(() => {
                onVerificationSuccess(phoneNumber);
              });
          }
        })
        .catch(err => {
          console.error(err);
          onVerificationSuccess(phoneNumber);
        });
    } else {
      alert('Invalid OTP. Use simulated code: 1234');
    }
  };

  const handleResend = () => {
    setTimer(30);
    alert('OTP code sent successfully!');
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <TouchableOpacity style={styles.backBtn} onPress={() => onNavigate('login')}>
        <Text style={styles.backBtnText}>← Back to Login</Text>
      </TouchableOpacity>

      <View style={styles.header}>
        <Image 
          source={require('../../assets/icon.png')} 
          style={{ width: 80, height: 80, borderRadius: 12, marginBottom: 12, resizeMode: 'contain' }} 
        />
        <Text style={styles.title}>Mobile Verification</Text>
        <Text style={styles.subtitle}>Secure your account with 2-step verification</Text>
      </View>

      <View style={styles.card}>
        {!otpSent ? (
          <View>
            <Text style={styles.cardTitle}>Verify Phone Number</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Enter Mobile Number</Text>
              <View style={styles.phoneInputRow}>
                <Text style={styles.countryCode}>+91</Text>
                <TextInput 
                  style={[styles.input, { flex: 1 }]} 
                  value={phoneNumber} 
                  onChangeText={setPhoneNumber} 
                  placeholder="98765 43210"
                  placeholderTextColor={COLORS.textLight}
                  keyboardType="phone-pad"
                  maxLength={10}
                />
              </View>
            </View>

            <TouchableOpacity style={styles.primaryBtn} onPress={handleSendOTP}>
              <Text style={styles.primaryBtnText}>Send Verification Code</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View>
            <Text style={styles.cardTitle}>Enter OTP Code</Text>
            <Text style={styles.instructions}>
              We sent a 4-digit code to <Text style={{ fontWeight: '700' }}>+91 {phoneNumber}</Text>. Enter it below.
            </Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>4-Digit OTP Code</Text>
              <TextInput 
                style={styles.otpInput} 
                value={otpCode} 
                onChangeText={setOtpCode} 
                placeholder="0 0 0 0"
                placeholderTextColor={COLORS.textLight}
                keyboardType="number-pad"
                maxLength={4}
                autoFocus
              />
            </View>

            <TouchableOpacity style={styles.primaryBtn} onPress={handleVerifyOTP}>
              <Text style={styles.primaryBtnText}>Verify & Proceed</Text>
            </TouchableOpacity>

            <View style={styles.timerRow}>
              {timer > 0 ? (
                <Text style={styles.timerText}>Resend code in {timer}s</Text>
              ) : (
                <TouchableOpacity onPress={handleResend}>
                  <Text style={styles.resendLink}>Resend Code OTP</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}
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
  backBtn: {
    position: 'absolute',
    top: 24,
    left: 24,
  },
  backBtnText: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 14,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
    marginTop: 40,
  },
  logoEmoji: {
    fontSize: 48,
    marginBottom: 8,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textMuted,
    marginTop: 4,
    textAlign: 'center',
    lineHeight: 20,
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
    marginBottom: 16,
  },
  instructions: {
    fontSize: 14,
    color: COLORS.textMuted,
    lineHeight: 20,
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  phoneInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingLeft: 14,
  },
  countryCode: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginRight: 10,
  },
  input: {
    padding: 12,
    fontSize: 16,
    color: COLORS.text,
  },
  otpInput: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 14,
    fontSize: 24,
    color: COLORS.text,
    textAlign: 'center',
    fontWeight: '700',
    letterSpacing: 8,
  },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: COLORS.textWhite,
    fontWeight: '700',
    fontSize: 16,
  },
  timerRow: {
    alignItems: 'center',
    marginTop: 20,
  },
  timerText: {
    fontSize: 14,
    color: COLORS.textLight,
  },
  resendLink: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '700',
  },
});

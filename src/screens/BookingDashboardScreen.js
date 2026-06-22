import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { API_BASE } from '../config';

export default function BookingDashboardScreen({ userPhone, onNavigate, onTripStart, themeColors }) {
  const [customers, setCustomers] = useState([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingType, setBookingType] = useState('Local');
  const [tripType, setTripType] = useState('One-way');
  const [pickup, setPickup] = useState('');
  const [drop, setDrop] = useState('');
  const [pickupTime, setPickupTime] = useState(new Date().toISOString().substring(0, 16)); // Format: YYYY-MM-DDTHH:MM
  const [requesting, setRequesting] = useState(false);

  const COLORS = themeColors;
  const styles = getStyles(COLORS);

  const [vehiclesList, setVehiclesList] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('Sedan');

  useEffect(() => {
    setLoading(true);
    const fetchCustomers = fetch(`${API_BASE}/customers`).then(res => res.json());
    const fetchVehicles = fetch(`${API_BASE}/vehicles`).then(res => res.json()).catch(() => []);

    Promise.all([fetchCustomers, fetchVehicles])
      .then(([customersData, vehiclesData]) => {
        setCustomers(customersData);
        setVehiclesList(vehiclesData);
        const matching = customersData.find(c => c.phone.replace(/[^0-9]/g, '') === userPhone.replace(/[^0-9]/g, ''));
        if (matching) {
          setSelectedCustomerId(matching.id);
        } else if (customersData.length > 0) {
          setSelectedCustomerId(customersData[0].id);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching metadata:', err);
        setLoading(false);
      });
  }, [userPhone]);

  const calculateEstimatedPrice = (type, category) => {
    let base = 1200;
    let factor = 1.0;
    if (category === 'Hatchback') factor = 0.8;
    else if (category === 'SUV') factor = 1.5;
    else if (category === 'Luxury') factor = 2.5;

    if (type === 'Local') base = 1200;
    else if (type.includes('Airport')) base = 1000;
    else base = 1800;

    return (base * factor * 1.05) + 200; // incl taxes + flat tolls
  };

  const handleBookRide = () => {
    if (!pickup || !drop) {
      Alert.alert('Details Missing', 'Please enter pickup and destination locations.');
      return;
    }

    if (!selectedCustomerId) {
      Alert.alert('Error', 'No registered customer account found.');
      return;
    }

    setRequesting(true);

    const bookingPayload = {
      customer_id: selectedCustomerId,
      booking_type: bookingType,
      trip_type: tripType,
      pickup_location: pickup,
      drop_location: drop,
      pickup_time: new Date(pickupTime).toISOString()
    };

    fetch(`${API_BASE}/bookings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(bookingPayload)
    })
      .then(res => {
        if (!res.ok) throw new Error('Booking Request Failed');
        return res.json();
      })
      .then(data => {
        setRequesting(false);
        Alert.alert('Booking Requested', `A matching ${selectedCategory} is in progress. Please assign a driver on the Admin Panel.`, [
          { text: 'Track Status', onPress: () => onTripStart(data.id) }
        ]);
      })
      .catch(err => {
        setRequesting(false);
        Alert.alert('Booking Error', 'Could not connect to operations server.');
      });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Fetching profile metadata...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greetingTitle}>Welcome Back</Text>
          <Text style={styles.greetingSub}>{userPhone}</Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={() => onNavigate('login')}>
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Where are you going?</Text>

        <Text style={styles.label}>Select Package</Text>
        <View style={styles.tabRow}>
          {['Local', 'Airport Pickup', 'Airport Drop', 'Outstation'].map(type => (
            <TouchableOpacity 
              key={type} 
              style={[styles.tabButton, bookingType === type && styles.tabActive]}
              onPress={() => setBookingType(type)}
            >
              <Text style={[styles.tabText, bookingType === type && styles.tabTextActive]}>{type.split(' ')[0]}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {bookingType === 'Outstation' && (
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Trip Options</Text>
            <View style={styles.tabRow}>
              {['One-way', 'Round Trip'].map(type => (
                <TouchableOpacity 
                  key={type} 
                  style={[styles.tabButton, tripType === type && styles.tabActive]}
                  onPress={() => setTripType(type)}
                >
                  <Text style={[styles.tabText, tripType === type && styles.tabTextActive]}>{type}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Pickup Address</Text>
          <TextInput 
            style={styles.input} 
            value={pickup} 
            onChangeText={setPickup} 
            placeholder="e.g. Chennai Central Station"
            placeholderTextColor={COLORS.textLight}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Destination Address</Text>
          <TextInput 
            style={styles.input} 
            value={drop} 
            onChangeText={setDrop} 
            placeholder="e.g. Marina Beach road"
            placeholderTextColor={COLORS.textLight}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Schedule Time</Text>
          <TextInput 
            style={styles.input} 
            value={pickupTime} 
            onChangeText={setPickupTime} 
            placeholder="YYYY-MM-DDTHH:MM"
            placeholderTextColor={COLORS.textLight}
          />
        </View>

        {/* Dynamic quote visual cards */}
        <Text style={styles.label}>Available Categories & Quotes</Text>
        <View style={{ gap: 8, marginBottom: 16 }}>
          {['Hatchback', 'Sedan', 'SUV', 'Luxury'].map(cls => {
            const isSel = selectedCategory === cls;
            const price = calculateEstimatedPrice(bookingType, cls);
            const count = vehiclesList.filter(v => v.type === cls && v.status === 'Available').length;
            
            return (
              <TouchableOpacity 
                key={cls}
                style={[
                  {
                    padding: 10,
                    borderRadius: 8,
                    borderWidth: 1,
                    borderColor: COLORS.border,
                    backgroundColor: COLORS.background,
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  },
                  isSel && { borderColor: COLORS.primary, backgroundColor: 'rgba(37, 99, 235, 0.05)' }
                ]}
                onPress={() => setSelectedCategory(cls)}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={{ fontSize: 20 }}>{cls === 'SUV' ? '🚙' : (cls === 'Luxury' ? '✨' : '🚗')}</Text>
                  <View>
                    <Text style={{ fontSize: 13, fontWeight: 'bold', color: COLORS.text }}>{cls}</Text>
                    <Text style={{ fontSize: 11, color: COLORS.textMuted }}>{count} Available</Text>
                  </View>
                </View>
                <Text style={{ fontSize: 14, fontWeight: 'bold', color: COLORS.primary }}>₹{price.toFixed(0)}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity 
          style={[styles.bookBtn, requesting && styles.bookBtnDisabled]} 
          onPress={handleBookRide}
          disabled={requesting}
        >
          {requesting ? (
            <ActivityIndicator color={COLORS.textWhite} />
          ) : (
            <Text style={styles.bookBtnText}>Confirm Ride Request</Text>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>🛡️ Murali Mobility Safety Shield</Text>
        <Text style={styles.infoBody}>All drivers are verify with Aadhaar validation and background police checks. Shared OTP verification ensures right pickup.</Text>
      </View>
    </ScrollView>
  );
}

const getStyles = (COLORS) => StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: COLORS.background,
    padding: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  loadingText: {
    marginTop: 12,
    color: COLORS.textMuted,
    fontSize: 14,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
    marginTop: 20,
  },
  greetingTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text,
  },
  greetingSub: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  logoutBtn: {
    padding: 8,
    borderRadius: 6,
    backgroundColor: COLORS.border,
  },
  logoutText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.danger,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 20,
    shadowColor: COLORS.shadowColor,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 16,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  tabRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
    flexWrap: 'wrap',
  },
  tabButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  tabActive: {
    borderColor: COLORS.primary,
    backgroundColor: 'rgba(37, 99, 235, 0.08)',
  },
  tabText: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  tabTextActive: {
    color: COLORS.primary,
  },
  inputGroup: {
    marginBottom: 16,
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
  bookBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginTop: 10,
  },
  bookBtnDisabled: {
    opacity: 0.6,
  },
  bookBtnText: {
    color: COLORS.textWhite,
    fontWeight: '700',
    fontSize: 16,
  },
  infoCard: {
    backgroundColor: 'rgba(16, 185, 129, 0.05)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.15)',
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.accent,
    marginBottom: 4,
  },
  infoBody: {
    fontSize: 12,
    color: COLORS.textMuted,
    lineHeight: 18,
  },
});

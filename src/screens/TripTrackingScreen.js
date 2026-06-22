import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ActivityIndicator } from 'react-native';
import { API_BASE } from '../config';

export default function TripTrackingScreen({ bookingId, onNavigate, onTripComplete, themeColors }) {
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  const COLORS = themeColors;
  const styles = getStyles(COLORS);

  const fetchBookingStatus = () => {
    fetch(`${API_BASE}/bookings`)
      .then(res => res.json())
      .then(data => {
        const current = data.find(b => b.id === bookingId);
        if (current) {
          setBooking(current);
          if (current.status === 'Completed') {
            onTripComplete(bookingId);
          }
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Error tracking booking:', err);
      });
  };

  useEffect(() => {
    fetchBookingStatus();
    const interval = setInterval(fetchBookingStatus, 4000);
    return () => clearInterval(interval);
  }, [bookingId]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Connecting to Dispatch Network...</Text>
      </View>
    );
  }

  if (!booking) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Booking not found.</Text>
        <TouchableOpacity style={styles.btn} onPress={() => onNavigate('dashboard')}>
          <Text style={styles.btnText}>Back to Dashboard</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.trackerHeader}>Live Trip Tracker</Text>
      <Text style={styles.bookingId}>Booking Reference: #{booking.id}</Text>

      <View style={styles.statusSection}>
        <View style={styles.avatarGlow}>
          <Text style={styles.avatarEmoji}>
            {booking.status === 'Requested' && '🧭'}
            {booking.status === 'Assigned' && '🚗'}
            {booking.status === 'Active' && '⚡'}
            {booking.status === 'Completed' && '✓'}
          </Text>
        </View>
        <Text style={styles.statusHeadline}>
          {booking.status === 'Requested' && 'Searching for Nearest Ride...'}
          {booking.status === 'Assigned' && 'Driver Assigned!'}
          {booking.status === 'Active' && 'Trip Active & En Route'}
          {booking.status === 'Completed' && 'Trip Safely Completed!'}
        </Text>
        <Text style={styles.statusDetail}>
          {booking.status === 'Requested' && 'Connecting to available local travel captains. Please wait...'}
          {booking.status === 'Assigned' && 'Your driver is preparing for pickup. Check status updates below.'}
          {booking.status === 'Active' && 'Driving towards drop destination. Enjoy your ride.'}
          {booking.status === 'Completed' && 'Thank you for riding with us. Redirecting to invoice...'}
        </Text>
      </View>

      {/* Visual GPS Telemetry Route Tracker */}
      {(booking.status === 'Active' || booking.status === 'Assigned') && (
        <View style={{
          backgroundColor: COLORS.card,
          borderRadius: 12,
          padding: 16,
          borderWidth: 1,
          borderColor: COLORS.border,
          marginBottom: 20
        }}>
          <Text style={{ fontSize: 12, fontWeight: '700', color: COLORS.textMuted, marginBottom: 12, textTransform: 'uppercase' }}>
            🛰️ Live Route Tracker Map
          </Text>
          
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <Text style={{ fontSize: 13, fontWeight: 'bold', color: COLORS.primary, flex: 1 }}>{booking.pickup_location}</Text>
            <Text style={{ fontSize: 13, fontWeight: 'bold', color: COLORS.accent, textAlign: 'right', flex: 1 }}>{booking.drop_location}</Text>
          </View>

          {/* Progress Path */}
          <View style={{ height: 6, backgroundColor: COLORS.border, borderRadius: 3, position: 'relative', marginVertical: 12 }}>
            <View style={{
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: booking.status === 'Active' ? '60%' : '15%',
              backgroundColor: COLORS.primary,
              borderRadius: 3
            }} />
            <Text style={{
              position: 'absolute',
              left: booking.status === 'Active' ? '55%' : '10%',
              top: -12,
              fontSize: 18
            }}>
              🚕
            </Text>
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
            <Text style={{ fontSize: 11, color: COLORS.textMuted }}>ETA: {booking.status === 'Active' ? '8 mins' : 'Captain arriving...'}</Text>
            <Text style={{ fontSize: 11, color: COLORS.textMuted }}>Distance: {booking.status === 'Active' ? 'Remaining 4.2 KM' : 'Dispatched'}</Text>
          </View>
        </View>
      )}

      {(booking.status === 'Assigned' || booking.status === 'Active') && booking.driver && booking.vehicle && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Your Captain & Ride</Text>
          
          <View style={styles.driverInfoRow}>
            <View style={styles.driverAvatar}>
              <Text style={styles.avatarText}>{booking.driver.name.substring(0, 2).toUpperCase()}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.driverName}>{booking.driver.name}</Text>
              <Text style={styles.licenseNo}>DL: {booking.driver.license_no}</Text>
              <Text style={styles.driverPhone}>📞 {booking.driver.phone}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.vehicleInfoRow}>
            <Text style={styles.vehicleNo}>{booking.vehicle.vehicle_no}</Text>
            <View>
              <Text style={styles.vehicleModel}>{booking.vehicle.model}</Text>
              <Text style={styles.vehicleType}>{booking.vehicle.type} Class</Text>
            </View>
          </View>
        </View>
      )}

      {booking.status === 'Requested' && (
        <View style={styles.instructionCard}>
          <Text style={styles.instructionTitle}>💡 Admin Note</Text>
          <Text style={styles.instructionBody}>To assign resources, open the Admin Web Panel on your desktop and assign a Driver and Vehicle to Booking #{booking.id}. Once assigned, this screen will update automatically!</Text>
        </View>
      )}

      {booking.status === 'Assigned' && (
        <View style={styles.instructionCard}>
          <Text style={styles.instructionTitle}>💡 Admin Note</Text>
          <Text style={styles.instructionBody}>Start the trip in the Admin Web Panel (enter starting odometer reading) to begin travel tracking.</Text>
        </View>
      )}

      {booking.status === 'Active' && (
        <View style={styles.instructionCard}>
          <Text style={styles.instructionTitle}>💡 Admin Note</Text>
          <Text style={styles.instructionBody}>Complete the trip in the Admin Web Panel (enter ending odometer reading) to generate the tax invoice.</Text>
        </View>
      )}

      <TouchableOpacity style={styles.cancelBtn} onPress={() => onNavigate('dashboard')}>
        <Text style={styles.cancelBtnText}>Back to Dashboard</Text>
      </TouchableOpacity>
    </View>
  );
}

const getStyles = (COLORS) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 24,
    justifyContent: 'center',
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    padding: 24,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 20,
  },
  trackerHeader: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
  },
  bookingId: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 30,
  },
  statusSection: {
    alignItems: 'center',
    marginBottom: 30,
  },
  avatarGlow: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(37, 99, 235, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(37, 99, 235, 0.2)',
    marginBottom: 20,
  },
  avatarEmoji: {
    fontSize: 40,
  },
  statusHeadline: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
  },
  statusDetail: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
    paddingHorizontal: 10,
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
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginBottom: 16,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  driverInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  driverAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: COLORS.textWhite,
    fontWeight: '700',
    fontSize: 16,
  },
  driverName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  licenseNo: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  driverPhone: {
    fontSize: 13,
    color: COLORS.primary,
    fontWeight: '600',
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 14,
  },
  vehicleInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  vehicleNo: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
    backgroundColor: COLORS.background,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  vehicleModel: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'right',
  },
  vehicleType: {
    fontSize: 12,
    color: COLORS.textMuted,
    textAlign: 'right',
    marginTop: 2,
  },
  instructionCard: {
    backgroundColor: 'rgba(245, 158, 11, 0.05)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.15)',
    marginBottom: 20,
  },
  instructionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.warning,
    marginBottom: 4,
  },
  instructionBody: {
    fontSize: 12,
    color: COLORS.textMuted,
    lineHeight: 18,
  },
  cancelBtn: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  cancelBtnText: {
    color: COLORS.textMuted,
    fontWeight: '700',
    fontSize: 14,
  },
  btn: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    padding: 12,
    width: '100%',
    alignItems: 'center',
  },
  btnText: {
    color: COLORS.textWhite,
    fontWeight: '700',
    fontSize: 14,
  },
});

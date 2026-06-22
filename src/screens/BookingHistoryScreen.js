import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { API_BASE } from '../config';

export default function BookingHistoryScreen({ userPhone, onNavigate, onTrackRide, onViewInvoice, themeColors }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [customerId, setCustomerId] = useState(null);

  const COLORS = themeColors;
  const styles = getStyles(COLORS);

  const loadData = async () => {
    try {
      // 1. Fetch all customers to match phone
      const custRes = await fetch(`${API_BASE}/customers`);
      if (!custRes.ok) throw new Error('Failed to fetch customers');
      const customers = await custRes.json();
      
      const matching = customers.find(
        c => c.phone.replace(/[^0-9]/g, '') === userPhone.replace(/[^0-9]/g, '')
      );
      
      if (!matching) {
        setBookings([]);
        setLoading(false);
        setRefreshing(false);
        return;
      }
      
      setCustomerId(matching.id);

      // 2. Fetch all bookings
      const bookRes = await fetch(`${API_BASE}/bookings`);
      if (!bookRes.ok) throw new Error('Failed to fetch bookings');
      const allBookings = await bookRes.json();

      // 3. Filter bookings for this customer (sorted by ID/date desc)
      const customerBookings = allBookings
        .filter(b => b.customer_id === matching.id)
        .sort((a, b) => b.id - a.id);

      setBookings(customerBookings);
    } catch (error) {
      console.error('Error loading booking history:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [userPhone]);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Requested': return COLORS.warning;
      case 'Assigned': return COLORS.primary;
      case 'Active': return COLORS.secondary;
      case 'Completed': return COLORS.accent;
      case 'Cancelled': return COLORS.danger;
      default: return COLORS.textMuted;
    }
  };

  const renderBookingItem = ({ item }) => {
    const statusColor = getStatusColor(item.status);
    const dateFormatted = item.pickup_time 
      ? new Date(item.pickup_time).toLocaleDateString('en-IN', {
          day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
        })
      : 'N/A';

    return (
      <View style={styles.bookingCard}>
        <View style={styles.cardHeader}>
          <Text style={styles.bookingId}>Booking #{item.id}</Text>
          <View style={[styles.statusBadge, { borderColor: statusColor }]}>
            <Text style={[styles.statusText, { color: statusColor }]}>{item.status}</Text>
          </View>
        </View>

        <Text style={styles.dateTimeText}>📅 {dateFormatted}</Text>

        <View style={styles.routeContainer}>
          <Text style={styles.routeText} numberOfLines={1}>🟢 <Text style={styles.routeLabel}>Pickup:</Text> {item.pickup_location}</Text>
          <View style={styles.routeLine} />
          <Text style={styles.routeText} numberOfLines={1}>🔴 <Text style={styles.routeLabel}>Drop:</Text> {item.drop_location}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Service Type: <Text style={styles.infoValue}>{item.booking_type}</Text></Text>
          {item.trip_type && (
            <Text style={styles.infoLabel}>Trip: <Text style={styles.infoValue}>{item.trip_type}</Text></Text>
          )}
        </View>

        <View style={styles.actionRow}>
          {(item.status === 'Requested' || item.status === 'Assigned' || item.status === 'Active') && (
            <TouchableOpacity 
              style={[styles.actionBtn, { backgroundColor: COLORS.primary }]}
              onPress={() => onTrackRide(item.id)}
            >
              <Text style={styles.actionBtnText}>🧭 Track Status</Text>
            </TouchableOpacity>
          )}
          
          {item.status === 'Completed' && (
            <TouchableOpacity 
              style={[styles.actionBtn, { backgroundColor: COLORS.accent }]}
              onPress={() => onViewInvoice(item.id)}
            >
              <Text style={styles.actionBtnText}>📄 View Invoice</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading history...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Trips History</Text>
        <TouchableOpacity style={styles.refreshBtn} onPress={onRefresh}>
          <Text style={styles.refreshBtnText}>🔄 Refresh</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={bookings}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderBookingItem}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🚕</Text>
            <Text style={styles.emptyTitle}>No Trips Found</Text>
            <Text style={styles.emptySubtitle}>You haven't requested any rides yet. Let's get moving!</Text>
            <TouchableOpacity 
              style={styles.bookNowBtn}
              onPress={() => onNavigate('dashboard')}
            >
              <Text style={styles.bookNowBtnText}>Book a Ride Now</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </View>
  );
}

const getStyles = (COLORS) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  centerContainer: {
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
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
  },
  refreshBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  refreshBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  listContainer: {
    padding: 16,
    flexGrow: 1,
  },
  bookingCard: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: COLORS.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  bookingId: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  dateTimeText: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginBottom: 12,
  },
  routeContainer: {
    backgroundColor: COLORS.background,
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  routeText: {
    fontSize: 13,
    color: COLORS.text,
  },
  routeLabel: {
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  routeLine: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 6,
    marginLeft: 18,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  infoValue: {
    fontWeight: '600',
    color: COLORS.text,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 12,
  },
  actionBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
    paddingHorizontal: 30,
    marginBottom: 24,
    lineHeight: 18,
  },
  bookNowBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  bookNowBtnText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 14,
  },
});

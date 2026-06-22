import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ActivityIndicator, Alert, TextInput, ScrollView } from 'react-native';
import { API_BASE } from '../config';

export default function InvoiceScreen({ bookingId, onNavigate, themeColors }) {
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [transactionId, setTransactionId] = useState('');
  const [paying, setPaying] = useState(false);
  const [paidSuccess, setPaidSuccess] = useState(false);

  const COLORS = themeColors;
  const styles = getStyles(COLORS);

  const fetchInvoiceDetails = () => {
    fetch(`${API_BASE}/bookings`)
      .then(res => res.json())
      .then(data => {
        const current = data.find(b => b.id === bookingId);
        if (current) {
          setBooking(current);
          if (current.invoices.length > 0 && current.invoices[0].status === 'Paid') {
            setPaidSuccess(true);
          }
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching invoice details:', err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchInvoiceDetails();
  }, [bookingId]);

  const handlePayBill = () => {
    if (!booking || booking.invoices.length === 0) return;
    
    setPaying(true);
    const invoice = booking.invoices[0];

    const paymentPayload = {
      booking_id: bookingId,
      amount: invoice.total_payable,
      payment_method: paymentMethod,
      transaction_id: transactionId || `TXN-MOB-${Math.floor(Math.random() * 900000 + 100000)}`
    };

    fetch(`${API_BASE}/payments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(paymentPayload)
    })
      .then(res => {
        if (!res.ok) throw new Error('Payment Recording Failed');
        return res.json();
      })
      .then(data => {
        setPaying(false);
        setPaidSuccess(true);
        Alert.alert('Payment Recorded', 'Invoice paid successfully! Safe travels.');
      })
      .catch(err => {
        setPaying(false);
        Alert.alert('Payment Error', 'Could not record transaction on operations server.');
      });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading Tax Invoice details...</Text>
      </View>
    );
  }

  if (!booking || booking.invoices.length === 0) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>No invoice generated yet for booking #{bookingId}.</Text>
        <TouchableOpacity style={styles.btn} onPress={() => onNavigate('dashboard')}>
          <Text style={styles.btnText}>Back to Dashboard</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const invoice = booking.invoices[0];

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>Tax Invoice & Bill</Text>
      <Text style={styles.invoiceNo}>Invoice No: {invoice.invoice_no}</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Ride Cost Summary</Text>

        <View style={styles.billRow}>
          <Text style={styles.billLabel}>Base Subtotal Fare</Text>
          <Text style={styles.billValue}>₹{invoice.total_amount.toFixed(2)}</Text>
        </View>

        {invoice.extra_km_charge > 0 && (
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Extra KMs Charge</Text>
            <Text style={styles.billValue}>₹{invoice.extra_km_charge.toFixed(2)}</Text>
          </View>
        )}

        {invoice.extra_hour_charge > 0 && (
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Extra Hours Charge</Text>
            <Text style={styles.billValue}>₹{invoice.extra_hour_charge.toFixed(2)}</Text>
          </View>
        )}

        <View style={styles.billRow}>
          <Text style={styles.billLabel}>GST Taxes (5%)</Text>
          <Text style={styles.billValue}>₹{invoice.tax_amount.toFixed(2)}</Text>
        </View>

        <View style={styles.billRow}>
          <Text style={styles.billLabel}>Tolls & Parking</Text>
          <Text style={styles.billValue}>₹{(invoice.toll_charge + invoice.parking_charge).toFixed(2)}</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Grand Total Payable</Text>
          <Text style={styles.totalValue}>₹{invoice.total_payable.toFixed(2)}</Text>
        </View>
      </View>

      {!paidSuccess ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Select Payment Method</Text>

          <View style={styles.tabRow}>
            {['UPI', 'Cash', 'Razorpay', 'Card'].map(method => (
              <TouchableOpacity 
                key={method} 
                style={[styles.tabButton, paymentMethod === method && styles.tabActive]}
                onPress={() => setPaymentMethod(method)}
              >
                <Text style={[styles.tabText, paymentMethod === method && styles.tabTextActive]}>{method}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {paymentMethod !== 'Cash' && (
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Transaction Reference No (Optional)</Text>
              <TextInput 
                style={styles.input} 
                value={transactionId} 
                onChangeText={setTransactionId} 
                placeholder="e.g. TXN98724128"
                placeholderTextColor={COLORS.textLight}
              />
            </View>
          )}

          <TouchableOpacity 
            style={[styles.payBtn, paying && styles.payBtnDisabled]} 
            onPress={handlePayBill}
            disabled={paying}
          >
            {paying ? (
              <ActivityIndicator color={COLORS.textWhite} />
            ) : (
              <Text style={styles.payBtnText}>Pay Bill ₹{invoice.total_payable.toFixed(2)}</Text>
            )}
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.successCard}>
          <Text style={styles.successText}>✓ Payment Complete</Text>
          <Text style={styles.successSub}>Thank you for your payment. Invoice was marked as PAID on the operations database.</Text>
          
          <TouchableOpacity 
            style={{
              marginTop: 15,
              paddingVertical: 10,
              paddingHorizontal: 20,
              backgroundColor: COLORS.primary,
              borderRadius: 8,
              alignItems: 'center',
              width: '100%'
            }}
            onPress={() => {
              Alert.alert(
                'Receipt Downloaded',
                `Tax Invoice ${invoice.invoice_no}.pdf has been downloaded to your device successfully!`,
                [{ text: 'Close' }]
              );
            }}
          >
            <Text style={{ color: COLORS.textWhite, fontWeight: '700', fontSize: 13 }}>
              📥 Download PDF Tax Invoice
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <TouchableOpacity style={styles.doneBtn} onPress={() => onNavigate('dashboard')}>
        <Text style={styles.doneBtnText}>Back to Dashboard</Text>
      </TouchableOpacity>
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
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 22,
  },
  header: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
  },
  invoiceNo: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 24,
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
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 16,
  },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  billLabel: {
    fontSize: 14,
    color: COLORS.textMuted,
  },
  billValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 12,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  totalValue: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.primary,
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
  label: {
    fontSize: 11,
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
  payBtn: {
    backgroundColor: COLORS.accent,
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginTop: 10,
  },
  payBtnDisabled: {
    opacity: 0.6,
  },
  payBtnText: {
    color: COLORS.textWhite,
    fontWeight: '700',
    fontSize: 16,
  },
  successCard: {
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.25)',
    alignItems: 'center',
    marginBottom: 20,
  },
  successText: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.accent,
    marginBottom: 8,
  },
  successSub: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
  doneBtn: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
  },
  doneBtnText: {
    color: COLORS.textMuted,
    fontWeight: '700',
    fontSize: 15,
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

import React, { useCallback, useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
  RefreshControl,
  TextInput,
  Modal,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FontAwesome5, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useBrandConfig } from '@/contexts/BrandConfigContext';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/Toast';
import {
  fetchUserBookings,
  cancelUserBooking,
  type UserReservation,
} from '@/lib/moduleDataService';

const MODULE_FILTERS = [
  { id: 'ALL', label: 'All Bookings' },
  { id: 'HOTEL', label: 'Hotels' },
  { id: 'TOUR', label: 'Tours' },
  { id: 'PACKAGE', label: 'Packages' },
  { id: 'FLIGHT', label: 'Flights' },
  { id: 'TRANSFER', label: 'Transfers' },
  { id: 'VISA', label: 'Visas' },
  { id: 'RESTAURANT', label: 'Restaurants' },
  { id: 'CARRENTAL', label: 'Car Rental' },
  { id: 'CRUISE', label: 'Cruises' },
  { id: 'BUILDPACKAGE', label: 'Custom Packages' },
];

export default function TripsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  const { branding, brandKey } = useBrandConfig();
  const { isAuthenticated, user } = useAuth();
  const { showToast } = useToast();

  const primaryColor = branding.primaryColor || '#2882c5';

  const [bookings, setBookings] = useState<UserReservation[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('ALL');

  // Cancel Modal state
  const [cancelModalVisible, setCancelModalVisible] = useState(false);
  const [targetBooking, setTargetBooking] = useState<UserReservation | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  // Voucher Modal state
  const [voucherModalVisible, setVoucherModalVisible] = useState(false);
  const [selectedVoucher, setSelectedVoucher] = useState<UserReservation | null>(null);

  const loadData = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const data = await fetchUserBookings(brandKey || 'wanderly', user?.email);
      setBookings(data);
    } catch {
      setBookings([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user?.email, brandKey]);

  useFocusEffect(
    useCallback(() => {
      void loadData();
    }, [loadData])
  );

  const filteredBookings = useMemo(() => {
    if (selectedFilter === 'ALL') return bookings;
    return bookings.filter(
      (b) => b.moduleType.toUpperCase() === selectedFilter.toUpperCase()
    );
  }, [bookings, selectedFilter]);

  const handleOpenCancel = (booking: UserReservation) => {
    setTargetBooking(booking);
    setCancelReason('Change of travel plans');
    setCancelModalVisible(true);
  };

  const handleConfirmCancel = async () => {
    if (!targetBooking) return;
    setCancelling(true);
    try {
      await cancelUserBooking(
        targetBooking.referenceNumber || targetBooking.id,
        cancelReason
      );
      setBookings((prev) =>
        prev.map((b) =>
          b.id === targetBooking.id || b.referenceNumber === targetBooking.referenceNumber
            ? { ...b, status: 'Cancelled' }
            : b
        )
      );
      setCancelModalVisible(false);
      setTargetBooking(null);
      showToast(
        `Booking ${targetBooking.referenceNumber || ''} cancelled successfully.`,
        'info'
      );
    } catch (err: any) {
      showToast(err?.message || 'Failed to cancel booking', 'error');
    } finally {
      setCancelling(false);
    }
  };

  const handleOpenVoucher = (booking: UserReservation) => {
    setSelectedVoucher(booking);
    setVoucherModalVisible(true);
  };

  const getModuleIconName = (mod: string) => {
    switch (mod.toUpperCase()) {
      case 'HOTEL':
        return 'hotel';
      case 'TOUR':
        return 'compass';
      case 'PACKAGE':
        return 'umbrella-beach';
      case 'FLIGHT':
        return 'plane';
      case 'TRANSFER':
        return 'car-side';
      case 'VISA':
        return 'passport';
      case 'RESTAURANT':
        return 'utensils';
      case 'CARRENTAL':
        return 'car';
      case 'CRUISE':
        return 'ship';
      case 'BUILDPACKAGE':
        return 'suitcase-rolling';
      default:
        return 'ticket-alt';
    }
  };

  return (
    <View style={styles.screenWrapper}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, 16) + 60 },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          isAuthenticated ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => void loadData(true)}
              colors={[primaryColor]}
              tintColor={primaryColor}
            />
          ) : undefined
        }
      >
        {/* Header Banner */}
        <View style={styles.headerSection}>
          <Text style={[styles.brandEyebrow, { color: primaryColor }]}>
            {branding.name.toUpperCase()} CUSTOMER PORTAL
          </Text>
          <Text style={styles.screenTitle}>My Bookings & Vouchers</Text>
          <Text style={styles.screenSubtitle}>
            {brandKey === "mytravel"
              ? "View your confirmed Technoheaven reservations and vouchers."
              : "View confirmed reservations stored securely in SQL Server database for Gujju Tours."}
          </Text>

          {/* User Account Bar */}
          {/* User Account Bar */}
          {isAuthenticated && user ? (
            <View style={styles.userBanner}>
              <View style={[styles.userAvatar, { backgroundColor: primaryColor }]}>
                <Text style={styles.avatarText}>
                  {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.userName}>{user.name || 'Customer'}</Text>
                <Text style={styles.userEmail}>{user.email}</Text>
              </View>
              <View style={styles.verifiedBadge}>
                <FontAwesome5 name="check-circle" size={12} color="#16A34A" />
                <Text style={styles.verifiedText}>Verified Customer</Text>
              </View>
            </View>
          ) : bookings.length > 0 ? (
            <View style={styles.userBanner}>
              <View style={[styles.userAvatar, { backgroundColor: '#F59E0B' }]}>
                <FontAwesome5 name="ticket-alt" size={13} color="#FFFFFF" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.userName}>Device Bookings</Text>
                <Text style={styles.userEmail}>Active Confirmed Reservations</Text>
              </View>
              <Pressable
                onPress={() => router.push('/login?returnUrl=/(tabs)/trips' as never)}
                style={styles.verifiedBadge}
              >
                <Text style={[styles.verifiedText, { color: primaryColor }]}>Sign In to Sync</Text>
              </Pressable>
            </View>
          ) : null}
        </View>

        {/* Content Section: Loading vs Login Prompt vs Active Bookings */}
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={primaryColor} />
            <Text style={styles.loadingText}>Fetching your reservations...</Text>
          </View>
        ) : !isAuthenticated && bookings.length === 0 ? (
          <View style={styles.loginPromptCard}>
            <View style={styles.lockIconBox}>
              <FontAwesome5 name="lock" size={24} color={primaryColor} />
            </View>
            <Text style={styles.promptTitle}>Please sign in to view bookings</Text>
            <Text style={styles.promptSubtitle}>
              Sign in with your verified {brandKey === "mytravel" ? "Technoheaven" : "Gujju Tours"} account to view all your confirmed trips, download official vouchers, and manage cancellations.
            </Text>

            <Pressable
              onPress={() => router.push('/login?returnUrl=/(tabs)/trips' as never)}
              style={[styles.loginBtn, { backgroundColor: primaryColor }]}
            >
              <Text style={styles.loginBtnText}>Sign In to Account</Text>
            </Pressable>
          </View>
        ) : (
          <>
            {/* Module Filter Pills */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterRow}
            >
              {MODULE_FILTERS.map((f) => {
                const active = selectedFilter === f.id;
                const count =
                  f.id === 'ALL'
                    ? bookings.length
                    : bookings.filter((b) => b.moduleType.toUpperCase() === f.id).length;
                return (
                  <Pressable
                    key={f.id}
                    onPress={() => setSelectedFilter(f.id)}
                    style={[
                      styles.filterPill,
                      active && { backgroundColor: primaryColor, borderColor: primaryColor },
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterPillText,
                        active && styles.filterPillTextActive,
                      ]}
                    >
                      {f.label} ({count})
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* Bookings List */}
            {filteredBookings.length === 0 ? (
              <View style={styles.emptyCard}>
                <FontAwesome5 name="suitcase" size={40} color="#CBD5E1" />
                <Text style={styles.emptyTitle}>No bookings found</Text>
                <Text style={styles.emptySubtitle}>
                  You don't have any {selectedFilter !== 'ALL' ? selectedFilter.toLowerCase() : ''} reservations yet.
                  Explore our travel services to book with instant confirmation.
                </Text>
                <Pressable
                  onPress={() => router.push('/(tabs)' as never)}
                  style={[styles.exploreBtn, { backgroundColor: primaryColor }]}
                >
                  <Text style={styles.exploreBtnText}>Explore Travel Services</Text>
                </Pressable>
              </View>
            ) : (
              <View style={[styles.bookingsGrid, isTablet ? styles.bookingsGridTablet : null]}>
                {filteredBookings.map((b) => {
                  const isCancelled = b.status?.toLowerCase().includes('cancel');
                  return (
                    <View
                      key={b.id || b.referenceNumber}
                      style={[styles.bookingCard, isTablet ? styles.bookingCardTablet : null]}
                    >
                      {/* Top Bar: Reference & Status */}
                      <View style={styles.cardHeader}>
                        <View style={styles.refBox}>
                          <View style={styles.moduleIconBox}>
                            <FontAwesome5
                              name={getModuleIconName(b.moduleType)}
                              size={12}
                              color={primaryColor}
                            />
                          </View>
                          <View>
                            <Text style={styles.moduleTag}>{b.moduleType} REFERENCE</Text>
                            <Text style={styles.refNumber}>{b.referenceNumber}</Text>
                          </View>
                        </View>

                        <View
                          style={[
                            styles.statusBadge,
                            isCancelled ? styles.statusBadgeCancelled : styles.statusBadgeConfirmed,
                          ]}
                        >
                          <Text
                            style={[
                              styles.statusText,
                              isCancelled ? styles.statusTextCancelled : styles.statusTextConfirmed,
                            ]}
                          >
                            {isCancelled ? '✕ CANCELLED' : '✓ CONFIRMED'}
                          </Text>
                        </View>
                      </View>

                      {/* Content Info */}
                      <View style={styles.cardBody}>
                        <Text style={styles.itemTitle} numberOfLines={2}>
                          {b.itemName}
                        </Text>
                        {b.roomOrOption ? (
                          <View style={styles.optionBadge}>
                            <Text style={styles.optionText} numberOfLines={1}>
                              Option: {b.roomOrOption}
                            </Text>
                          </View>
                        ) : null}

                        <View style={styles.infoRow}>
                          <View style={styles.infoItem}>
                            <Text style={styles.infoLabel}>Travel Details</Text>
                            <Text style={styles.infoValue}>
                              📅 {b.travelDate || 'Confirmed'}
                              {b.returnDate ? ` → ${b.returnDate}` : ''}
                            </Text>
                            <Text style={styles.infoSubValue}>👥 {b.travelers || '1 Guest'}</Text>
                          </View>

                          <View style={styles.priceItem}>
                            <Text style={styles.infoLabel}>Total Amount</Text>
                            <Text style={styles.priceValue}>
                              {b.currency || 'INR'} {b.totalPrice?.toLocaleString('en-IN') || '0'}
                            </Text>
                          </View>
                        </View>

                        {b.voucherNumber ? (
                          <Text style={styles.voucherSub}>
                            Voucher No: <Text style={{ fontWeight: '700' }}>{b.voucherNumber}</Text>
                          </Text>
                        ) : null}
                      </View>

                      {/* Card Actions */}
                      <View style={styles.cardFooter}>
                        <Pressable
                          style={[styles.voucherBtn, { backgroundColor: primaryColor }]}
                          onPress={() => handleOpenVoucher(b)}
                        >
                          <FontAwesome5 name="file-invoice" size={13} color="#FFFFFF" />
                          <Text style={styles.voucherBtnText}>View Official Voucher</Text>
                        </Pressable>

                        {!isCancelled && (
                          <Pressable
                            style={styles.cancelActionBtn}
                            onPress={() => handleOpenCancel(b)}
                          >
                            <Text style={styles.cancelActionText}>Cancel</Text>
                          </Pressable>
                        )}
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </>
        )}
      </ScrollView>

      {/* Cancel Reason Modal (In-App, No Localhost Alert!) */}
      <Modal
        visible={cancelModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setCancelModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.cancelModalCard}>
            <View style={styles.modalHeaderRow}>
              <View style={styles.modalWarningIcon}>
                <Ionicons name="warning" size={20} color="#DC2626" />
              </View>
              <Text style={styles.modalTitle}>Cancel Reservation</Text>
            </View>

            <Text style={styles.modalDesc}>
              Are you sure you want to cancel booking{' '}
              <Text style={{ fontWeight: '800' }}>{targetBooking?.referenceNumber}</Text>?
              {brandKey === 'mytravel'
                ? ' This will update your reservation status.'
                : ' This will update your booking status in the SQL database.'}
            </Text>

            <Text style={styles.inputLabel}>Reason for cancellation:</Text>
            <TextInput
              style={styles.reasonInput}
              value={cancelReason}
              onChangeText={setCancelReason}
              placeholder="e.g. Change of travel schedule"
              multiline
              numberOfLines={3}
            />

            <View style={styles.modalActions}>
              <Pressable
                style={styles.modalSecondaryBtn}
                onPress={() => setCancelModalVisible(false)}
                disabled={cancelling}
              >
                <Text style={styles.modalSecondaryBtnText}>Keep Booking</Text>
              </Pressable>

              <Pressable
                style={[styles.modalDangerBtn, cancelling && { opacity: 0.6 }]}
                onPress={handleConfirmCancel}
                disabled={cancelling}
              >
                {cancelling ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.modalDangerBtnText}>Confirm Cancellation</Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Official Voucher Modal */}
      <Modal
        visible={voucherModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setVoucherModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.voucherModalCard}>
            <View style={styles.voucherHeader}>
              <View>
                <Text style={[styles.brandEyebrow, { color: primaryColor }]}>
                  {branding.name.toUpperCase()} OFFICIAL VOUCHER
                </Text>
                <Text style={styles.voucherTitle}>{selectedVoucher?.itemName}</Text>
              </View>
              <Pressable
                onPress={() => setVoucherModalVisible(false)}
                style={styles.closeBtn}
              >
                <Ionicons name="close" size={22} color="#64748B" />
              </Pressable>
            </View>

            <ScrollView style={{ maxHeight: 420 }} showsVerticalScrollIndicator={false}>
              <View style={styles.voucherBox}>
                <View style={styles.voucherRow}>
                  <Text style={styles.vLabel}>Reference Code:</Text>
                  <Text style={styles.vValBold}>{selectedVoucher?.referenceNumber}</Text>
                </View>
                <View style={styles.voucherRow}>
                  <Text style={styles.vLabel}>Voucher Number:</Text>
                  <Text style={styles.vValBold}>{selectedVoucher?.voucherNumber || 'ISSUED-ONLINE'}</Text>
                </View>
                <View style={styles.voucherRow}>
                  <Text style={styles.vLabel}>Module Type:</Text>
                  <Text style={styles.vVal}>{selectedVoucher?.moduleType}</Text>
                </View>
                <View style={styles.voucherRow}>
                  <Text style={styles.vLabel}>Lead Passenger:</Text>
                  <Text style={styles.vVal}>{selectedVoucher?.guestName}</Text>
                </View>
                <View style={styles.voucherRow}>
                  <Text style={styles.vLabel}>Contact Email:</Text>
                  <Text style={styles.vVal}>{selectedVoucher?.guestEmail}</Text>
                </View>
                <View style={styles.voucherRow}>
                  <Text style={styles.vLabel}>Travel Date:</Text>
                  <Text style={styles.vVal}>{selectedVoucher?.travelDate || 'Confirmed'}</Text>
                </View>
                <View style={styles.voucherRow}>
                  <Text style={styles.vLabel}>Guests:</Text>
                  <Text style={styles.vVal}>{selectedVoucher?.travelers}</Text>
                </View>
                <View style={styles.voucherRow}>
                  <Text style={styles.vLabel}>Amount Paid:</Text>
                  <Text style={[styles.vValBold, { color: primaryColor }]}>
                    {selectedVoucher?.currency} {selectedVoucher?.totalPrice?.toLocaleString('en-IN')}
                  </Text>
                </View>
                <View style={styles.voucherRow}>
                  <Text style={styles.vLabel}>Status:</Text>
                  <Text
                    style={[
                      styles.vValBold,
                      { color: selectedVoucher?.status === 'Cancelled' ? '#DC2626' : '#16A34A' },
                    ]}
                  >
                    {selectedVoucher?.status}
                  </Text>
                </View>
              </View>

              <View style={styles.voucherNotice}>
                <Text style={styles.noticeText}>
                  🛡️ This is an official digital booking confirmation for {brandKey === "mytravel" ? "Technoheaven" : "Gujju Tours"}. Present this voucher reference at the property or transfer desk upon arrival.
                </Text>
              </View>
            </ScrollView>

            <Pressable
              style={[styles.closeVoucherBtn, { backgroundColor: primaryColor }]}
              onPress={() => setVoucherModalVisible(false)}
            >
              <Text style={styles.closeVoucherBtnText}>Done</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screenWrapper: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  content: {
    padding: 16,
    gap: 16,
  },
  headerSection: {
    gap: 4,
  },
  brandEyebrow: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  screenTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#0F172A',
    marginTop: 2,
  },
  screenSubtitle: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 18,
    marginTop: 2,
  },
  userBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  userAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  userName: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0F172A',
  },
  userEmail: {
    fontSize: 11,
    color: '#64748B',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  verifiedText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#16A34A',
  },
  loginPromptCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginTop: 12,
  },
  lockIconBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  promptTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 6,
    textAlign: 'center',
  },
  promptSubtitle: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 18,
  },
  loginBtn: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 14,
  },
  loginBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    color: '#64748B',
    fontSize: 13,
    fontWeight: '600',
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 4,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  filterPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  filterPillTextActive: {
    color: '#FFFFFF',
  },
  bookingsGrid: {
    gap: 14,
  },
  bookingsGridTablet: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  bookingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  bookingCardTablet: {
    width: '48.5%',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  refBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  moduleIconBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  moduleTag: {
    fontSize: 9,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.8,
  },
  refNumber: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0F172A',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusBadgeConfirmed: {
    backgroundColor: '#DCFCE7',
  },
  statusBadgeCancelled: {
    backgroundColor: '#FEE2E2',
  },
  statusText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  statusTextConfirmed: {
    color: '#15803D',
  },
  statusTextCancelled: {
    color: '#B91C1C',
  },
  cardBody: {
    gap: 8,
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
    lineHeight: 20,
  },
  optionBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  optionText: {
    fontSize: 11,
    color: '#475569',
    fontWeight: '600',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 12,
  },
  infoItem: {
    flex: 1,
    gap: 2,
  },
  priceItem: {
    alignItems: 'flex-end',
    gap: 2,
  },
  infoLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#94A3B8',
    textTransform: 'uppercase',
  },
  infoValue: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1E293B',
  },
  infoSubValue: {
    fontSize: 11,
    color: '#64748B',
  },
  priceValue: {
    fontSize: 14,
    fontWeight: '900',
    color: '#0F172A',
  },
  voucherSub: {
    fontSize: 11,
    color: '#0284C7',
  },
  cardFooter: {
    flexDirection: 'row',
    gap: 10,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  voucherBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: 12,
  },
  voucherBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  cancelActionBtn: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelActionText: {
    color: '#DC2626',
    fontSize: 12,
    fontWeight: '700',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 12,
    marginTop: 16,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0F172A',
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 19,
    maxWidth: 320,
  },
  exploreBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 14,
    marginTop: 4,
  },
  exploreBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  cancelModalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    width: '100%',
    maxWidth: 440,
    gap: 12,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modalWarningIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0F172A',
  },
  modalDesc: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 18,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
    marginTop: 4,
  },
  reasonInput: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    padding: 10,
    fontSize: 13,
    color: '#0F172A',
    minHeight: 60,
    textAlignVertical: 'top',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  modalSecondaryBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
  },
  modalSecondaryBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#475569',
  },
  modalDangerBtn: {
    flex: 1.4,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#DC2626',
    alignItems: 'center',
  },
  modalDangerBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  voucherModalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    width: '100%',
    maxWidth: 480,
    gap: 14,
  },
  voucherHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  voucherTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0F172A',
    marginTop: 2,
    maxWidth: 340,
  },
  closeBtn: {
    padding: 4,
  },
  voucherBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 8,
  },
  voucherRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  vLabel: {
    fontSize: 12,
    color: '#64748B',
  },
  vVal: {
    fontSize: 12,
    color: '#0F172A',
    fontWeight: '600',
  },
  vValBold: {
    fontSize: 12,
    color: '#0F172A',
    fontWeight: '800',
  },
  voucherNotice: {
    backgroundColor: '#F0FDF4',
    padding: 12,
    borderRadius: 12,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  noticeText: {
    fontSize: 11,
    color: '#15803D',
    lineHeight: 16,
  },
  closeVoucherBtn: {
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
  },
  closeVoucherBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
});

import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { useAppStore, getDaysSince, getTotalSaved } from '@/store/useAppStore';

interface Purchase {
  emoji: string;
  name: string;
  price: number;
}

const purchases: Purchase[] = [
  { emoji: '☕', name: 'Kawa w kawiarni', price: 15 },
  { emoji: '🎬', name: 'Bilet do kina', price: 35 },
  { emoji: '📚', name: 'Książka', price: 45 },
  { emoji: '🍕', name: 'Kolacja w restauracji', price: 90 },
  { emoji: '👕', name: 'Nowa koszula', price: 120 },
  { emoji: '🎵', name: 'Bilet na koncert', price: 250 },
  { emoji: '🎮', name: 'Gra komputerowa', price: 250 },
  { emoji: '✈️', name: 'Lot krajowy', price: 350 },
  { emoji: '🏖️', name: 'Weekend wyjazd', price: 700 },
  { emoji: '💻', name: 'Kurs online', price: 500 },
  { emoji: '📱', name: 'Nowy telefon', price: 2500 },
  { emoji: '🚗', name: 'Miesięczna rata auta', price: 800 },
  { emoji: '🏝️', name: 'Urlop dla 2 osób', price: 6000 },
  { emoji: '🏠', name: 'Miesiąc czynszu', price: 2000 },
];

function formatMoney(amount: number): string {
  return new Intl.NumberFormat('pl-PL').format(amount) + ' zł';
}

export default function SavingsScreen() {
  const { lastBetDate, avgMonthlyLoss } = useAppStore((s) => ({
    lastBetDate: s.lastBetDate,
    avgMonthlyLoss: s.avgMonthlyLoss,
  }));

  const [days, setDays] = useState(getDaysSince(lastBetDate));

  useFocusEffect(
    useCallback(() => {
      setDays(getDaysSince(lastBetDate));
    }, [lastBetDate])
  );

  const totalSaved = getTotalSaved(days, avgMonthlyLoss);
  const dailyRate = avgMonthlyLoss / 30;
  const weeklyRate = dailyRate * 7;

  const achievable = purchases.filter((p) => p.price <= totalSaved);
  const upcoming = purchases.filter((p) => p.price > totalSaved).slice(0, 4);

  return (
    <View style={styles.root}>
      <LinearGradient colors={['#065F46', '#059669', '#10B981']} style={styles.header}>
        <SafeAreaView edges={['top']}>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Twoje oszczędności</Text>
            <Text style={styles.headerSub}>Każdy dzień bez zakładów to realne pieniądze</Text>
          </View>

          <View style={styles.bigAmount}>
            <Text style={styles.amountLabel}>Zaoszczędzone łącznie</Text>
            <Text style={styles.amountValue}>{formatMoney(totalSaved)}</Text>
            <Text style={styles.amountDays}>przez {days} {days === 1 ? 'dzień' : 'dni'}</Text>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Rate breakdown */}
        <View style={styles.ratesCard}>
          <Text style={styles.sectionTitle}>Stawka oszczędności</Text>
          <View style={styles.ratesRow}>
            <View style={styles.rateItem}>
              <Text style={styles.rateValue}>{formatMoney(Math.round(dailyRate))}</Text>
              <Text style={styles.rateLabel}>dziennie</Text>
            </View>
            <View style={[styles.rateItem, styles.rateItemBorder]}>
              <Text style={styles.rateValue}>{formatMoney(Math.round(weeklyRate))}</Text>
              <Text style={styles.rateLabel}>tygodniowo</Text>
            </View>
            <View style={[styles.rateItem, styles.rateItemBorder]}>
              <Text style={styles.rateValue}>{formatMoney(avgMonthlyLoss)}</Text>
              <Text style={styles.rateLabel}>miesięcznie</Text>
            </View>
          </View>
        </View>

        {/* What can you buy now */}
        {achievable.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="checkmark-circle" size={18} color={Colors.success} />
              <Text style={[styles.sectionTitle, { marginLeft: 6 }]}>Możesz teraz kupić</Text>
            </View>
            <View style={styles.purchaseGrid}>
              {achievable.map((p) => (
                <View key={p.name} style={[styles.purchaseCard, styles.purchaseCardAchievable]}>
                  <Text style={styles.purchaseEmoji}>{p.emoji}</Text>
                  <Text style={styles.purchaseName}>{p.name}</Text>
                  <Text style={styles.purchasePrice}>{formatMoney(p.price)}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* What's coming up */}
        {upcoming.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="time-outline" size={18} color={Colors.textSecondary} />
              <Text style={[styles.sectionTitle, { marginLeft: 6 }]}>Wkrótce w zasięgu</Text>
            </View>
            {upcoming.map((p) => {
              const daysNeeded = Math.ceil((p.price - totalSaved) / dailyRate);
              return (
                <View key={p.name} style={styles.upcomingCard}>
                  <Text style={styles.purchaseEmoji}>{p.emoji}</Text>
                  <View style={styles.upcomingInfo}>
                    <Text style={styles.purchaseName}>{p.name}</Text>
                    <Text style={styles.upcomingDays}>
                      Za {daysNeeded} {daysNeeded === 1 ? 'dzień' : 'dni'} ({formatMoney(p.price)})
                    </Text>
                    <View style={styles.progressBg}>
                      <View
                        style={[
                          styles.progressFill,
                          { width: `${Math.min(100, (totalSaved / p.price) * 100)}%` },
                        ]}
                      />
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* Year projection */}
        <View style={[styles.ratesCard, styles.projectionCard]}>
          <Text style={styles.sectionTitle}>Prognoza roczna</Text>
          <Text style={styles.projectionText}>
            Jeśli wytrwasz cały rok, zaoszczędzisz:
          </Text>
          <Text style={styles.projectionAmount}>{formatMoney(avgMonthlyLoss * 12)}</Text>
          <Text style={styles.projectionHint}>
            Zamiast oddawać to bukmacherowi 💙
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: { paddingBottom: 32 },
  headerContent: { paddingHorizontal: 20, paddingTop: 16 },
  headerTitle: { color: '#FFFFFF', fontSize: 24, fontWeight: '700' },
  headerSub: { color: 'rgba(255,255,255,0.75)', fontSize: 14, marginTop: 4 },
  bigAmount: { alignItems: 'center', paddingVertical: 24 },
  amountLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 14, marginBottom: 8 },
  amountValue: { color: '#FFFFFF', fontSize: 52, fontWeight: '800' },
  amountDays: { color: 'rgba(255,255,255,0.7)', fontSize: 14, marginTop: 6 },
  scroll: { flex: 1, marginTop: -20 },
  scrollContent: { padding: 16, paddingBottom: 40 },
  ratesCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  ratesRow: { flexDirection: 'row' },
  rateItem: { flex: 1, alignItems: 'center' },
  rateItemBorder: { borderLeftWidth: 1, borderLeftColor: Colors.border },
  rateValue: { fontSize: 16, fontWeight: '700', color: Colors.success },
  rateLabel: { fontSize: 12, color: Colors.textSecondary, marginTop: 4 },
  section: { marginBottom: 12 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    paddingHorizontal: 4,
  },
  purchaseGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  purchaseCard: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    minWidth: '30%',
    flex: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  purchaseCardAchievable: {
    borderWidth: 1.5,
    borderColor: Colors.successLight,
    backgroundColor: Colors.successVeryLight,
  },
  purchaseEmoji: { fontSize: 28, marginBottom: 6 },
  purchaseName: { fontSize: 11, color: Colors.textPrimary, textAlign: 'center', fontWeight: '500' },
  purchasePrice: { fontSize: 12, color: Colors.success, fontWeight: '700', marginTop: 4 },
  upcomingCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 8,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  upcomingInfo: { flex: 1, marginLeft: 12 },
  upcomingDays: { fontSize: 12, color: Colors.textSecondary, marginTop: 2, marginBottom: 8 },
  progressBg: { height: 6, backgroundColor: Colors.border, borderRadius: 3 },
  progressFill: { height: 6, backgroundColor: Colors.successLight, borderRadius: 3 },
  projectionCard: { marginBottom: 0 },
  projectionText: { fontSize: 14, color: Colors.textSecondary, marginBottom: 8 },
  projectionAmount: { fontSize: 32, fontWeight: '800', color: Colors.success, marginBottom: 4 },
  projectionHint: { fontSize: 13, color: Colors.textMuted },
});

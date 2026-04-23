import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useState, useCallback, useEffect } from 'react';
import { useFocusEffect, router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Colors } from '@/constants/colors';
import { useAppStore, getDaysSince, getTotalSaved, MoodType } from '@/store/useAppStore';
import { getCurrentMilestone, getNextMilestone } from '@/constants/milestones';
import { getDailyQuote } from '@/constants/quotes';
import {
  requestNotificationPermission,
  scheduleMotivationNotifications,
} from '@/hooks/useNotifications';

const MOOD_OPTIONS: { value: MoodType; label: string; emoji: string; color: string }[] = [
  { value: 'urge', label: 'Pokusa', emoji: '🚨', color: Colors.urge },
  { value: 'win', label: 'Pokonałem', emoji: '💪', color: Colors.win },
  { value: 'difficult', label: 'Trudny dzień', emoji: '😓', color: Colors.difficult },
  { value: 'neutral', label: 'Neutralny', emoji: '😌', color: Colors.neutral },
];

function formatMoney(amount: number): string {
  return new Intl.NumberFormat('pl-PL').format(amount) + ' zł';
}

export default function HomeScreen() {
  const {
    userName, lastBetDate, avgMonthlyLoss, journal, addJournalEntry, resetProgress,
    notificationsRequested, setNotificationsEnabled, setNotificationsRequested,
  } = useAppStore((s) => ({
    userName: s.userName,
    lastBetDate: s.lastBetDate,
    avgMonthlyLoss: s.avgMonthlyLoss,
    journal: s.journal,
    addJournalEntry: s.addJournalEntry,
    resetProgress: s.resetProgress,
    notificationsRequested: s.notificationsRequested,
    setNotificationsEnabled: s.setNotificationsEnabled,
    setNotificationsRequested: s.setNotificationsRequested,
  }));

  const [days, setDays] = useState(getDaysSince(lastBetDate));
  const [quickModalVisible, setQuickModalVisible] = useState(false);
  const [quickText, setQuickText] = useState('');
  const [selectedMood, setSelectedMood] = useState<MoodType>('urge');
  const [resetModalVisible, setResetModalVisible] = useState(false);

  // Poproś o powiadomienia raz przy pierwszym otwarciu ekranu
  useEffect(() => {
    if (notificationsRequested) return;
    (async () => {
      setNotificationsRequested(true);
      const granted = await requestNotificationPermission();
      setNotificationsEnabled(granted);
      if (granted) {
        await scheduleMotivationNotifications(userName, getDaysSince(lastBetDate));
      }
    })();
  }, []);

  // Refresh days count when screen is focused
  useFocusEffect(
    useCallback(() => {
      setDays(getDaysSince(lastBetDate));
    }, [lastBetDate])
  );

  const saved = getTotalSaved(days, avgMonthlyLoss);
  const milestone = getCurrentMilestone(days);
  const nextMilestone = getNextMilestone(days);
  const quote = getDailyQuote();
  const urgesResisted = journal.filter((e) => e.mood === 'urge').length;

  function handleSaveQuick() {
    if (!quickText.trim()) return;
    addJournalEntry(quickText.trim(), selectedMood);
    setQuickText('');
    setSelectedMood('urge');
    setQuickModalVisible(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  function handleResetConfirm() {
    const today = new Date();
    const dateStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    resetProgress(dateStr);
    setDays(0);
    setResetModalVisible(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  }

  const daysLabel =
    days === 1 ? 'dzień' : days >= 2 && days <= 4 ? 'dni' : 'dni';

  return (
    <View style={styles.root}>
      <LinearGradient colors={['#1E3A8A', '#1E40AF', '#2563EB']} style={styles.header}>
        <SafeAreaView edges={['top']}>
          <View style={styles.headerContent}>
            <View>
              <Text style={styles.greeting}>Cześć, {userName}! 👋</Text>
              <Text style={styles.date}>{new Date().toLocaleDateString('pl-PL', { weekday: 'long', day: 'numeric', month: 'long' })}</Text>
            </View>
            <TouchableOpacity onPress={() => setResetModalVisible(true)} style={styles.menuBtn}>
              <Ionicons name="ellipsis-horizontal" size={22} color="rgba(255,255,255,0.7)" />
            </TouchableOpacity>
          </View>

          {/* Big counter */}
          <View style={styles.counterContainer}>
            <Text style={styles.daysNumber}>{days}</Text>
            <Text style={styles.daysLabel}>{daysLabel} bez zakładów</Text>
            {milestone && (
              <View style={styles.milestoneBadge}>
                <Text style={styles.milestoneText}>
                  {milestone.emoji} {milestone.description}
                </Text>
              </View>
            )}
          </View>
        </SafeAreaView>
      </LinearGradient>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{formatMoney(saved)}</Text>
            <Text style={styles.statLabel}>Zaoszczędzone</Text>
          </View>
          <View style={[styles.statCard, styles.statCardBorder]}>
            <Text style={styles.statValue}>{urgesResisted}</Text>
            <Text style={styles.statLabel}>Pokus pokonanych</Text>
          </View>
        </View>

        {/* Next milestone */}
        {nextMilestone && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Następny kamień milowy</Text>
            <View style={styles.milestoneRow}>
              <Text style={styles.milestoneEmoji}>{nextMilestone.emoji}</Text>
              <View style={styles.milestoneInfo}>
                <Text style={styles.milestoneLabel}>{nextMilestone.label}</Text>
                <Text style={styles.milestoneRemaining}>
                  Jeszcze {nextMilestone.days - days} {nextMilestone.days - days === 1 ? 'dzień' : 'dni'}
                </Text>
              </View>
            </View>
            <View style={styles.progressBarBg}>
              <View
                style={[
                  styles.progressBarFill,
                  {
                    width: `${Math.min(100, (days / nextMilestone.days) * 100)}%`,
                  },
                ]}
              />
            </View>
          </View>
        )}

        {/* Daily quote */}
        <View style={[styles.card, styles.quoteCard]}>
          <Ionicons name="chatbubble-ellipses" size={20} color={Colors.primaryLight} style={styles.quoteIcon} />
          <Text style={styles.quoteText}>"{quote.text}"</Text>
          {quote.author && <Text style={styles.quoteAuthor}>— {quote.author}</Text>}
        </View>

        {/* SOS button */}
        <TouchableOpacity
          style={styles.sosButton}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
            router.push('/sos');
          }}
          activeOpacity={0.88}
        >
          <LinearGradient
            colors={['#EF4444', '#DC2626']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.sosGradient}
          >
            <Text style={styles.sosEmoji}>🆘</Text>
            <View style={styles.sosTextGroup}>
              <Text style={styles.sosTitle}>Tryb SOS</Text>
              <Text style={styles.sosSub}>Oddychanie · Uziemienie · Timer</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.8)" />
          </LinearGradient>
        </TouchableOpacity>

        {/* Quick action: I feel an urge */}
        <TouchableOpacity
          style={styles.urgeButton}
          onPress={() => {
            setSelectedMood('urge');
            setQuickModalVisible(true);
          }}
          activeOpacity={0.85}
        >
          <Ionicons name="warning" size={22} color={Colors.urge} />
          <Text style={styles.urgeButtonText}>Czuję pokusę – zapisz ją</Text>
          <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.winButton}
          onPress={() => {
            setSelectedMood('win');
            setQuickModalVisible(true);
          }}
          activeOpacity={0.85}
        >
          <Ionicons name="trophy" size={22} color={Colors.win} />
          <Text style={styles.winButtonText}>Mam powód do dumy!</Text>
          <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
        </TouchableOpacity>
      </ScrollView>

      {/* Quick journal modal */}
      <Modal visible={quickModalVisible} animationType="slide" transparent>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Jak się czujesz?</Text>

            <View style={styles.moodRow}>
              {MOOD_OPTIONS.map((m) => (
                <TouchableOpacity
                  key={m.value}
                  style={[
                    styles.moodOption,
                    selectedMood === m.value && { borderColor: m.color, borderWidth: 2 },
                  ]}
                  onPress={() => setSelectedMood(m.value)}
                >
                  <Text style={styles.moodEmoji}>{m.emoji}</Text>
                  <Text style={[styles.moodLabel, selectedMood === m.value && { color: m.color }]}>
                    {m.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              style={styles.modalInput}
              placeholder="Napisz co teraz czujesz lub co się wydarzyło..."
              placeholderTextColor={Colors.textMuted}
              value={quickText}
              onChangeText={setQuickText}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              autoFocus
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setQuickModalVisible(false)}
              >
                <Text style={styles.cancelBtnText}>Anuluj</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSaveQuick}>
                <Text style={styles.saveBtnText}>Zapisz</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Reset modal */}
      <Modal visible={resetModalVisible} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, styles.resetSheet]}>
            <Text style={styles.resetTitle}>Opcje</Text>
            <TouchableOpacity
              style={styles.resetOption}
              onPress={() => {
                setResetModalVisible(false);
                Alert.alert(
                  'Zresetuj postęp',
                  'Miałeś nawrót? Nie oceniamy. Każdy restart to siła.\n\nCzy chcesz ustawić dzisiaj jako nowy start?',
                  [
                    { text: 'Anuluj', style: 'cancel' },
                    { text: 'Zaczynam od nowa', style: 'destructive', onPress: handleResetConfirm },
                  ]
                );
              }}
            >
              <Ionicons name="refresh" size={20} color={Colors.danger} />
              <Text style={[styles.resetOptionText, { color: Colors.danger }]}>Miałem nawrót – reset licznika</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.resetCancel} onPress={() => setResetModalVisible(false)}>
              <Text style={styles.resetCancelText}>Zamknij</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: { paddingBottom: 32 },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  greeting: { color: '#FFFFFF', fontSize: 22, fontWeight: '700' },
  date: { color: 'rgba(255,255,255,0.7)', fontSize: 14, marginTop: 2, textTransform: 'capitalize' },
  menuBtn: { padding: 4 },
  counterContainer: { alignItems: 'center', paddingVertical: 24 },
  daysNumber: { color: '#FFFFFF', fontSize: 96, fontWeight: '800', lineHeight: 96 },
  daysLabel: { color: 'rgba(255,255,255,0.85)', fontSize: 20, fontWeight: '500', marginTop: 4 },
  milestoneBadge: {
    marginTop: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
  },
  milestoneText: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  scroll: { flex: 1, marginTop: -20 },
  scrollContent: { padding: 16, paddingBottom: 40 },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    marginBottom: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  statCard: { flex: 1, padding: 20, alignItems: 'center' },
  statCardBorder: { borderLeftWidth: 1, borderLeftColor: Colors.border },
  statValue: { fontSize: 20, fontWeight: '700', color: Colors.success, marginBottom: 4 },
  statLabel: { fontSize: 12, color: Colors.textSecondary, textAlign: 'center' },
  card: {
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
  cardTitle: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary, marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.5 },
  milestoneRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  milestoneEmoji: { fontSize: 36, marginRight: 12 },
  milestoneInfo: { flex: 1 },
  milestoneLabel: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary },
  milestoneRemaining: { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
  progressBarBg: { height: 8, backgroundColor: Colors.border, borderRadius: 4 },
  progressBarFill: { height: 8, backgroundColor: Colors.primary, borderRadius: 4 },
  quoteCard: { backgroundColor: Colors.primaryVeryLight },
  quoteIcon: { marginBottom: 8 },
  quoteText: { fontSize: 15, color: Colors.textPrimary, lineHeight: 22, fontStyle: 'italic' },
  quoteAuthor: { fontSize: 12, color: Colors.textSecondary, marginTop: 8, textAlign: 'right' },
  sosButton: {
    borderRadius: 16,
    marginBottom: 8,
    overflow: 'hidden',
    shadowColor: '#EF4444',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  sosGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    gap: 12,
  },
  sosEmoji: { fontSize: 28 },
  sosTextGroup: { flex: 1 },
  sosTitle: { fontSize: 17, fontWeight: '800', color: '#FFFFFF' },
  sosSub: { fontSize: 12, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  urgeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 18,
    marginBottom: 8,
    borderLeftWidth: 4,
    borderLeftColor: Colors.urge,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  urgeButtonText: { flex: 1, fontSize: 15, fontWeight: '600', color: Colors.textPrimary, marginLeft: 12 },
  winButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 18,
    marginBottom: 8,
    borderLeftWidth: 4,
    borderLeftColor: Colors.win,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  winButtonText: { flex: 1, fontSize: 15, fontWeight: '600', color: Colors.textPrimary, marginLeft: 12 },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 20,
  },
  modalTitle: { fontSize: 20, fontWeight: '700', color: Colors.textPrimary, marginBottom: 16 },
  moodRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  moodOption: {
    flex: 1,
    alignItems: 'center',
    padding: 10,
    borderRadius: 12,
    backgroundColor: Colors.background,
    marginHorizontal: 4,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  moodEmoji: { fontSize: 24, marginBottom: 4 },
  moodLabel: { fontSize: 11, color: Colors.textSecondary, fontWeight: '500', textAlign: 'center' },
  modalInput: {
    backgroundColor: Colors.background,
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: Colors.textPrimary,
    minHeight: 100,
    marginBottom: 16,
  },
  modalButtons: { flexDirection: 'row', gap: 12 },
  cancelBtn: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    backgroundColor: Colors.background,
    alignItems: 'center',
  },
  cancelBtnText: { fontSize: 15, fontWeight: '600', color: Colors.textSecondary },
  saveBtn: {
    flex: 2,
    padding: 16,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    alignItems: 'center',
  },
  saveBtnText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
  // Reset
  resetSheet: { paddingBottom: Platform.OS === 'ios' ? 40 : 24 },
  resetTitle: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary, marginBottom: 20, textAlign: 'center' },
  resetOption: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 },
  resetOptionText: { fontSize: 15, fontWeight: '600' },
  resetCancel: { padding: 16, alignItems: 'center', marginTop: 8 },
  resetCancelText: { fontSize: 15, color: Colors.textSecondary },
});

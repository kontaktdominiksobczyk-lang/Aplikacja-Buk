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
import { useState, useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Colors } from '@/constants/colors';
import { useAppStore, getDaysSince, getTotalSaved, Goal } from '@/store/useAppStore';

function formatMoney(amount: number): string {
  return new Intl.NumberFormat('pl-PL').format(amount) + ' zł';
}

const GOAL_SUGGESTIONS = [
  { emoji: '📱', title: 'Nowy telefon', amount: 2500 },
  { emoji: '🏖️', title: 'Wakacje', amount: 5000 },
  { emoji: '💻', title: 'Laptop', amount: 3500 },
  { emoji: '🎓', title: 'Kurs / szkolenie', amount: 1000 },
  { emoji: '🚗', title: 'Remont auta', amount: 2000 },
  { emoji: '🏋️', title: 'Karnet na siłownię (rok)', amount: 800 },
];

function GoalCard({
  goal,
  savedTotal,
  onToggle,
  onDelete,
}: {
  goal: Goal;
  savedTotal: number;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const progress = Math.min(1, savedTotal / goal.amount);
  const achievable = savedTotal >= goal.amount;
  const daysRate = 30; // placeholder, will be calculated
  const percentText = Math.round(progress * 100);

  return (
    <View style={[styles.goalCard, goal.completed && styles.goalCardCompleted]}>
      <View style={styles.goalHeader}>
        <TouchableOpacity
          style={[styles.checkbox, goal.completed && styles.checkboxChecked]}
          onPress={onToggle}
        >
          {goal.completed && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
        </TouchableOpacity>
        <Text style={[styles.goalTitle, goal.completed && styles.goalTitleDone]}>
          {goal.title}
        </Text>
        {achievable && !goal.completed && (
          <View style={styles.achievableBadge}>
            <Text style={styles.achievableText}>🎯 Osiągalny!</Text>
          </View>
        )}
        <TouchableOpacity onPress={onDelete} style={styles.deleteBtn}>
          <Ionicons name="trash-outline" size={16} color={Colors.textMuted} />
        </TouchableOpacity>
      </View>

      <View style={styles.goalAmounts}>
        <Text style={styles.goalSaved}>{formatMoney(Math.min(savedTotal, goal.amount))}</Text>
        <Text style={styles.goalDivider}> / </Text>
        <Text style={styles.goalTarget}>{formatMoney(goal.amount)}</Text>
        <Text style={styles.goalPercent}>{percentText}%</Text>
      </View>

      <View style={styles.progressBg}>
        <View
          style={[
            styles.progressFill,
            { width: `${percentText}%` },
            achievable && styles.progressFillAchievable,
            goal.completed && styles.progressFillDone,
          ]}
        />
      </View>

      {!achievable && !goal.completed && (
        <Text style={styles.goalRemaining}>
          Brakuje {formatMoney(goal.amount - savedTotal)}
        </Text>
      )}
    </View>
  );
}

export default function GoalsScreen() {
  const { lastBetDate, avgMonthlyLoss, goals, addGoal, toggleGoal, deleteGoal } = useAppStore(
    (s) => ({
      lastBetDate: s.lastBetDate,
      avgMonthlyLoss: s.avgMonthlyLoss,
      goals: s.goals,
      addGoal: s.addGoal,
      toggleGoal: s.toggleGoal,
      deleteGoal: s.deleteGoal,
    })
  );

  const [savedTotal, setSavedTotal] = useState(() =>
    getTotalSaved(getDaysSince(lastBetDate), avgMonthlyLoss)
  );
  const [modalVisible, setModalVisible] = useState(false);
  const [goalTitle, setGoalTitle] = useState('');
  const [goalAmount, setGoalAmount] = useState('');

  useFocusEffect(
    useCallback(() => {
      setSavedTotal(getTotalSaved(getDaysSince(lastBetDate), avgMonthlyLoss));
    }, [lastBetDate, avgMonthlyLoss])
  );

  function handleAddGoal() {
    const amount = parseFloat(goalAmount.replace(',', '.'));
    if (!goalTitle.trim() || !amount || amount <= 0) return;
    addGoal(goalTitle.trim(), amount);
    setGoalTitle('');
    setGoalAmount('');
    setModalVisible(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  function handleSuggestion(s: typeof GOAL_SUGGESTIONS[0]) {
    setGoalTitle(s.emoji + ' ' + s.title);
    setGoalAmount(String(s.amount));
  }

  function handleDelete(id: string) {
    Alert.alert('Usuń cel', 'Czy na pewno chcesz usunąć ten cel?', [
      { text: 'Anuluj', style: 'cancel' },
      { text: 'Usuń', style: 'destructive', onPress: () => deleteGoal(id) },
    ]);
  }

  const active = goals.filter((g) => !g.completed);
  const completed = goals.filter((g) => g.completed);

  return (
    <View style={styles.root}>
      <SafeAreaView edges={['top']} style={styles.headerSafe}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.headerTitle}>Moje cele</Text>
            <Text style={styles.headerSub}>
              Oszczędzone: <Text style={styles.savedAmount}>{formatMoney(savedTotal)}</Text>
            </Text>
          </View>
          <TouchableOpacity style={styles.addButton} onPress={() => setModalVisible(true)}>
            <Ionicons name="add" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      {goals.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>🎯</Text>
          <Text style={styles.emptyTitle}>Postaw sobie cel</Text>
          <Text style={styles.emptyText}>
            Konkretny cel finansowy motywuje bardziej niż abstrakcyjne "chcę oszczędzać".
            Na co odkładasz pieniądze?
          </Text>
          <TouchableOpacity style={styles.emptyButton} onPress={() => setModalVisible(true)}>
            <Text style={styles.emptyButtonText}>Dodaj pierwszy cel</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          {active.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              savedTotal={savedTotal}
              onToggle={() => {
                toggleGoal(goal.id);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              }}
              onDelete={() => handleDelete(goal.id)}
            />
          ))}

          {completed.length > 0 && (
            <>
              <Text style={styles.completedHeader}>Osiągnięte cele 🏆</Text>
              {completed.map((goal) => (
                <GoalCard
                  key={goal.id}
                  goal={goal}
                  savedTotal={savedTotal}
                  onToggle={() => toggleGoal(goal.id)}
                  onDelete={() => handleDelete(goal.id)}
                />
              ))}
            </>
          )}
        </ScrollView>
      )}

      {/* Add goal modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Nowy cel finansowy</Text>

            <Text style={styles.inputLabel}>Nazwa celu</Text>
            <TextInput
              style={styles.textInput}
              placeholder="np. Wakacje za granicą"
              placeholderTextColor={Colors.textMuted}
              value={goalTitle}
              onChangeText={setGoalTitle}
              autoFocus
            />

            <Text style={styles.inputLabel}>Kwota (PLN)</Text>
            <TextInput
              style={styles.textInput}
              placeholder="np. 3000"
              placeholderTextColor={Colors.textMuted}
              value={goalAmount}
              onChangeText={(t) => setGoalAmount(t.replace(/[^0-9,\.]/g, ''))}
              keyboardType="decimal-pad"
            />

            <Text style={styles.suggestionsLabel}>Propozycje:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.suggestionsScroll}>
              <View style={styles.suggestionsRow}>
                {GOAL_SUGGESTIONS.map((s) => (
                  <TouchableOpacity
                    key={s.title}
                    style={styles.suggestionChip}
                    onPress={() => handleSuggestion(s)}
                  >
                    <Text style={styles.suggestionEmoji}>{s.emoji}</Text>
                    <Text style={styles.suggestionText}>{s.title}</Text>
                    <Text style={styles.suggestionPrice}>{formatMoney(s.amount)}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => {
                  setGoalTitle('');
                  setGoalAmount('');
                  setModalVisible(false);
                }}
              >
                <Text style={styles.cancelBtnText}>Anuluj</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.saveBtn, (!goalTitle.trim() || !goalAmount) && styles.saveBtnDisabled]}
                onPress={handleAddGoal}
                disabled={!goalTitle.trim() || !goalAmount}
              >
                <Text style={styles.saveBtnText}>Dodaj cel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  headerSafe: { backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  headerTitle: { fontSize: 26, fontWeight: '700', color: Colors.textPrimary },
  headerSub: { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
  savedAmount: { color: Colors.success, fontWeight: '700' },
  addButton: {
    backgroundColor: Colors.primary,
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: { padding: 16, paddingBottom: 40 },
  goalCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 18,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  goalCardCompleted: { opacity: 0.65 },
  goalHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 8 },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: { backgroundColor: Colors.success, borderColor: Colors.success },
  goalTitle: { flex: 1, fontSize: 15, fontWeight: '600', color: Colors.textPrimary },
  goalTitleDone: { textDecorationLine: 'line-through', color: Colors.textMuted },
  achievableBadge: {
    backgroundColor: Colors.successVeryLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  achievableText: { fontSize: 11, color: Colors.success, fontWeight: '600' },
  deleteBtn: { padding: 4 },
  goalAmounts: { flexDirection: 'row', alignItems: 'baseline', marginBottom: 8 },
  goalSaved: { fontSize: 18, fontWeight: '700', color: Colors.primary },
  goalDivider: { fontSize: 14, color: Colors.textMuted },
  goalTarget: { fontSize: 14, color: Colors.textSecondary },
  goalPercent: { marginLeft: 'auto', fontSize: 13, fontWeight: '600', color: Colors.textSecondary },
  progressBg: { height: 8, backgroundColor: Colors.border, borderRadius: 4, marginBottom: 8 },
  progressFill: { height: 8, backgroundColor: Colors.primaryLight, borderRadius: 4 },
  progressFillAchievable: { backgroundColor: Colors.success },
  progressFillDone: { backgroundColor: Colors.successLight },
  goalRemaining: { fontSize: 12, color: Colors.textMuted },
  completedHeader: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginVertical: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyEmoji: { fontSize: 56, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: Colors.textPrimary, marginBottom: 8 },
  emptyText: { fontSize: 15, color: Colors.textSecondary, textAlign: 'center', lineHeight: 22, marginBottom: 24 },
  emptyButton: { backgroundColor: Colors.primary, paddingHorizontal: 24, paddingVertical: 14, borderRadius: 12 },
  emptyButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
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
  inputLabel: { fontSize: 13, color: Colors.textSecondary, fontWeight: '600', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 },
  textInput: {
    backgroundColor: Colors.background,
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: Colors.textPrimary,
    marginBottom: 14,
  },
  suggestionsLabel: { fontSize: 13, color: Colors.textSecondary, fontWeight: '600', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  suggestionsScroll: { marginBottom: 16 },
  suggestionsRow: { flexDirection: 'row', gap: 8 },
  suggestionChip: {
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderRadius: 12,
    padding: 10,
    minWidth: 90,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  suggestionEmoji: { fontSize: 22, marginBottom: 4 },
  suggestionText: { fontSize: 10, color: Colors.textPrimary, textAlign: 'center', fontWeight: '500', marginBottom: 2 },
  suggestionPrice: { fontSize: 10, color: Colors.success, fontWeight: '600' },
  modalButtons: { flexDirection: 'row', gap: 12 },
  cancelBtn: { flex: 1, padding: 16, borderRadius: 12, backgroundColor: Colors.background, alignItems: 'center' },
  cancelBtnText: { fontSize: 15, fontWeight: '600', color: Colors.textSecondary },
  saveBtn: { flex: 2, padding: 16, borderRadius: 12, backgroundColor: Colors.primary, alignItems: 'center' },
  saveBtnDisabled: { opacity: 0.5 },
  saveBtnText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
});

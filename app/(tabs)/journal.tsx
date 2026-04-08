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
import { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { format, isToday, isYesterday } from 'date-fns';
import { pl } from 'date-fns/locale';
import { Colors } from '@/constants/colors';
import { useAppStore, MoodType, JournalEntry } from '@/store/useAppStore';

const MOODS: { value: MoodType; label: string; emoji: string; color: string; bg: string }[] = [
  { value: 'urge', label: 'Pokusa', emoji: '🚨', color: Colors.urge, bg: Colors.urgeLight },
  { value: 'win', label: 'Pokonałem', emoji: '💪', color: Colors.win, bg: Colors.winLight },
  { value: 'difficult', label: 'Trudny dzień', emoji: '😓', color: Colors.difficult, bg: Colors.difficultLight },
  { value: 'neutral', label: 'Neutralny', emoji: '😌', color: Colors.neutral, bg: Colors.neutralLight },
];

function getMood(value: MoodType) {
  return MOODS.find((m) => m.value === value) ?? MOODS[3];
}

function formatEntryDate(dateStr: string): string {
  const date = new Date(dateStr);
  if (isToday(date)) return `Dzisiaj, ${format(date, 'HH:mm')}`;
  if (isYesterday(date)) return `Wczoraj, ${format(date, 'HH:mm')}`;
  return format(date, 'd MMMM, HH:mm', { locale: pl });
}

function EntryCard({ entry, onDelete }: { entry: JournalEntry; onDelete: () => void }) {
  const mood = getMood(entry.mood);
  return (
    <View style={[styles.entryCard, { borderLeftColor: mood.color }]}>
      <View style={styles.entryHeader}>
        <View style={[styles.moodBadge, { backgroundColor: mood.bg }]}>
          <Text style={styles.moodBadgeEmoji}>{mood.emoji}</Text>
          <Text style={[styles.moodBadgeLabel, { color: mood.color }]}>{mood.label}</Text>
        </View>
        <Text style={styles.entryDate}>{formatEntryDate(entry.createdAt)}</Text>
        <TouchableOpacity onPress={onDelete} style={styles.deleteBtn}>
          <Ionicons name="trash-outline" size={16} color={Colors.textMuted} />
        </TouchableOpacity>
      </View>
      <Text style={styles.entryContent}>{entry.content}</Text>
    </View>
  );
}

type FilterType = 'all' | MoodType;

export default function JournalScreen() {
  const { journal, addJournalEntry, deleteJournalEntry } = useAppStore((s) => ({
    journal: s.journal,
    addJournalEntry: s.addJournalEntry,
    deleteJournalEntry: s.deleteJournalEntry,
  }));

  const [modalVisible, setModalVisible] = useState(false);
  const [text, setText] = useState('');
  const [selectedMood, setSelectedMood] = useState<MoodType>('urge');
  const [filter, setFilter] = useState<FilterType>('all');

  const filtered =
    filter === 'all' ? journal : journal.filter((e) => e.mood === filter);

  function handleSave() {
    if (!text.trim()) return;
    addJournalEntry(text.trim(), selectedMood);
    setText('');
    setSelectedMood('urge');
    setModalVisible(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  function handleDelete(id: string) {
    Alert.alert('Usuń wpis', 'Czy na pewno chcesz usunąć ten wpis?', [
      { text: 'Anuluj', style: 'cancel' },
      {
        text: 'Usuń',
        style: 'destructive',
        onPress: () => deleteJournalEntry(id),
      },
    ]);
  }

  return (
    <View style={styles.root}>
      <SafeAreaView edges={['top']} style={styles.header}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.headerTitle}>Dziennik</Text>
            <Text style={styles.headerSub}>{journal.length} {journal.length === 1 ? 'wpis' : 'wpisów'}</Text>
          </View>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setModalVisible(true)}
            activeOpacity={0.85}
          >
            <Ionicons name="add" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Filter tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll} contentContainerStyle={styles.filterRow}>
          <TouchableOpacity
            style={[styles.filterChip, filter === 'all' && styles.filterChipActive]}
            onPress={() => setFilter('all')}
          >
            <Text style={[styles.filterLabel, filter === 'all' && styles.filterLabelActive]}>
              Wszystkie ({journal.length})
            </Text>
          </TouchableOpacity>
          {MOODS.map((m) => {
            const count = journal.filter((e) => e.mood === m.value).length;
            return (
              <TouchableOpacity
                key={m.value}
                style={[
                  styles.filterChip,
                  filter === m.value && { backgroundColor: m.bg, borderColor: m.color },
                ]}
                onPress={() => setFilter(m.value)}
              >
                <Text style={styles.filterEmoji}>{m.emoji}</Text>
                <Text
                  style={[
                    styles.filterLabel,
                    filter === m.value && { color: m.color, fontWeight: '600' },
                  ]}
                >
                  {m.label} ({count})
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </SafeAreaView>

      {filtered.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>📓</Text>
          <Text style={styles.emptyTitle}>Brak wpisów</Text>
          <Text style={styles.emptyText}>
            Zapisuj swoje myśli, pokusy i sukcesy. Dziennik pomaga rozumieć własne wzorce.
          </Text>
          <TouchableOpacity style={styles.emptyButton} onPress={() => setModalVisible(true)}>
            <Text style={styles.emptyButtonText}>Dodaj pierwszy wpis</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          {filtered.map((entry) => (
            <EntryCard
              key={entry.id}
              entry={entry}
              onDelete={() => handleDelete(entry.id)}
            />
          ))}
        </ScrollView>
      )}

      {/* Add entry modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Nowy wpis</Text>

            <Text style={styles.moodSectionLabel}>Jak się czujesz?</Text>
            <View style={styles.moodRow}>
              {MOODS.map((m) => (
                <TouchableOpacity
                  key={m.value}
                  style={[
                    styles.moodOption,
                    selectedMood === m.value && {
                      backgroundColor: m.bg,
                      borderColor: m.color,
                      borderWidth: 2,
                    },
                  ]}
                  onPress={() => setSelectedMood(m.value)}
                >
                  <Text style={styles.moodEmoji}>{m.emoji}</Text>
                  <Text
                    style={[
                      styles.moodLabel,
                      selectedMood === m.value && { color: m.color, fontWeight: '600' },
                    ]}
                  >
                    {m.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              style={styles.textInput}
              placeholder="Co się dzisiaj wydarzyło? Co teraz czujesz?"
              placeholderTextColor={Colors.textMuted}
              value={text}
              onChangeText={setText}
              multiline
              numberOfLines={5}
              textAlignVertical="top"
              autoFocus
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => {
                  setText('');
                  setModalVisible(false);
                }}
              >
                <Text style={styles.cancelBtnText}>Anuluj</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.saveBtn, !text.trim() && styles.saveBtnDisabled]}
                onPress={handleSave}
                disabled={!text.trim()}
              >
                <Text style={styles.saveBtnText}>Zapisz</Text>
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
  header: { backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 12,
  },
  headerTitle: { fontSize: 26, fontWeight: '700', color: Colors.textPrimary },
  headerSub: { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
  addButton: {
    backgroundColor: Colors.primary,
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterScroll: { maxHeight: 48 },
  filterRow: { paddingHorizontal: 16, paddingBottom: 12, gap: 8, flexDirection: 'row' },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: Colors.background,
    borderWidth: 1.5,
    borderColor: Colors.border,
    gap: 4,
  },
  filterChipActive: { backgroundColor: Colors.primaryVeryLight, borderColor: Colors.primary },
  filterEmoji: { fontSize: 13 },
  filterLabel: { fontSize: 12, color: Colors.textSecondary, fontWeight: '500' },
  filterLabelActive: { color: Colors.primary, fontWeight: '600' },
  listContent: { padding: 16, paddingBottom: 40 },
  entryCard: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  entryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 8,
  },
  moodBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    gap: 4,
  },
  moodBadgeEmoji: { fontSize: 12 },
  moodBadgeLabel: { fontSize: 11, fontWeight: '600' },
  entryDate: { flex: 1, fontSize: 11, color: Colors.textMuted },
  deleteBtn: { padding: 4 },
  entryContent: { fontSize: 14, color: Colors.textPrimary, lineHeight: 20 },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyEmoji: { fontSize: 56, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: Colors.textPrimary, marginBottom: 8 },
  emptyText: {
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  emptyButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
  },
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
  moodSectionLabel: { fontSize: 13, color: Colors.textSecondary, fontWeight: '600', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 },
  moodRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  moodOption: {
    flex: 1,
    alignItems: 'center',
    padding: 10,
    borderRadius: 12,
    backgroundColor: Colors.background,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  moodEmoji: { fontSize: 22, marginBottom: 4 },
  moodLabel: { fontSize: 10, color: Colors.textSecondary, textAlign: 'center', fontWeight: '500' },
  textInput: {
    backgroundColor: Colors.background,
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: Colors.textPrimary,
    minHeight: 120,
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
  saveBtnDisabled: { opacity: 0.5 },
  saveBtnText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
});

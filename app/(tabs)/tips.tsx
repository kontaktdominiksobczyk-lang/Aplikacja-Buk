import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Modal,
} from 'react-native';
import { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import {
  tips,
  getDailyTip,
  categoryLabels,
  categoryColors,
  TipCategory,
  Tip,
} from '@/constants/tips';

type FilterType = 'all' | TipCategory;

const CATEGORIES: TipCategory[] = ['psychologia', 'finanse', 'praktyczne', 'zdrowie'];

function TipCard({ tip, onPress }: { tip: Tip; onPress: () => void }) {
  const catColor = categoryColors[tip.category];
  return (
    <TouchableOpacity style={styles.tipCard} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.tipCardHeader}>
        <Text style={styles.tipEmoji}>{tip.emoji}</Text>
        <View
          style={[styles.categoryBadge, { backgroundColor: catColor.bg }]}
        >
          <Text style={[styles.categoryBadgeText, { color: catColor.text }]}>
            {categoryLabels[tip.category]}
          </Text>
        </View>
      </View>
      <Text style={styles.tipTitle}>{tip.title}</Text>
      <Text style={styles.tipPreview} numberOfLines={2}>
        {tip.content}
      </Text>
      <View style={styles.readMore}>
        <Text style={styles.readMoreText}>Czytaj więcej</Text>
        <Ionicons name="chevron-forward" size={14} color={Colors.primaryLight} />
      </View>
    </TouchableOpacity>
  );
}

function TipModal({ tip, visible, onClose }: { tip: Tip | null; visible: boolean; onClose: () => void }) {
  if (!tip) return null;
  const catColor = categoryColors[tip.category];
  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalSheet}>
          <View style={styles.modalHandle} />
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.modalEmoji}>{tip.emoji}</Text>
            <View style={[styles.categoryBadge, { backgroundColor: catColor.bg, alignSelf: 'flex-start', marginBottom: 12 }]}>
              <Text style={[styles.categoryBadgeText, { color: catColor.text }]}>
                {categoryLabels[tip.category]}
              </Text>
            </View>
            <Text style={styles.modalTitle}>{tip.title}</Text>
            <Text style={styles.modalContent}>{tip.content}</Text>
          </ScrollView>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeBtnText}>Zamknij</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

export default function TipsScreen() {
  const [filter, setFilter] = useState<FilterType>('all');
  const [selectedTip, setSelectedTip] = useState<Tip | null>(null);
  const dailyTip = getDailyTip();

  const filtered = filter === 'all' ? tips : tips.filter((t) => t.category === filter);
  const otherTips = filtered.filter((t) => t.id !== dailyTip.id);

  return (
    <View style={styles.root}>
      <SafeAreaView edges={['top']} style={styles.headerSafe}>
        <Text style={styles.headerTitle}>Wskazówki</Text>
        <Text style={styles.headerSub}>Wiedza, która pomaga wytrwać</Text>

        {/* Category filter */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterScroll}
          contentContainerStyle={styles.filterRow}
        >
          <TouchableOpacity
            style={[styles.filterChip, filter === 'all' && styles.filterChipActive]}
            onPress={() => setFilter('all')}
          >
            <Text style={[styles.filterLabel, filter === 'all' && styles.filterLabelActive]}>
              Wszystkie
            </Text>
          </TouchableOpacity>
          {CATEGORIES.map((cat) => {
            const catColor = categoryColors[cat];
            const active = filter === cat;
            return (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.filterChip,
                  active && { backgroundColor: catColor.bg, borderColor: catColor.text },
                ]}
                onPress={() => setFilter(cat)}
              >
                <Text
                  style={[
                    styles.filterLabel,
                    active && { color: catColor.text, fontWeight: '600' },
                  ]}
                >
                  {categoryLabels[cat]}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </SafeAreaView>

      <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
        {/* Daily tip highlight */}
        {(filter === 'all' || filter === dailyTip.category) && (
          <TouchableOpacity
            style={styles.dailyCard}
            onPress={() => setSelectedTip(dailyTip)}
            activeOpacity={0.9}
          >
            <View style={styles.dailyBadge}>
              <Ionicons name="sunny" size={14} color="#D97706" />
              <Text style={styles.dailyBadgeText}>Porada dnia</Text>
            </View>
            <Text style={styles.dailyEmoji}>{dailyTip.emoji}</Text>
            <Text style={styles.dailyTitle}>{dailyTip.title}</Text>
            <Text style={styles.dailyPreview} numberOfLines={3}>{dailyTip.content}</Text>
            <View style={styles.readMore}>
              <Text style={[styles.readMoreText, { color: '#D97706' }]}>Czytaj więcej</Text>
              <Ionicons name="chevron-forward" size={14} color="#D97706" />
            </View>
          </TouchableOpacity>
        )}

        {/* Emergency help banner */}
        <View style={styles.helpBanner}>
          <Ionicons name="call" size={20} color={Colors.danger} />
          <View style={styles.helpText}>
            <Text style={styles.helpTitle}>Potrzebujesz pomocy teraz?</Text>
            <Text style={styles.helpNumber}>Telefon zaufania: 116 123</Text>
          </View>
          <Text style={styles.helpBadge}>24/7</Text>
        </View>

        {/* Other tips */}
        {otherTips.map((tip) => (
          <TipCard key={tip.id} tip={tip} onPress={() => setSelectedTip(tip)} />
        ))}
      </ScrollView>

      <TipModal
        tip={selectedTip}
        visible={!!selectedTip}
        onClose={() => setSelectedTip(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  headerSafe: {
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 0,
  },
  headerTitle: { fontSize: 26, fontWeight: '700', color: Colors.textPrimary },
  headerSub: { fontSize: 13, color: Colors.textSecondary, marginTop: 2, marginBottom: 12 },
  filterScroll: { maxHeight: 48 },
  filterRow: { paddingBottom: 12, gap: 8, flexDirection: 'row' },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: Colors.background,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  filterChipActive: { backgroundColor: Colors.primaryVeryLight, borderColor: Colors.primary },
  filterLabel: { fontSize: 12, color: Colors.textSecondary, fontWeight: '500' },
  filterLabelActive: { color: Colors.primary, fontWeight: '600' },
  listContent: { padding: 16, paddingBottom: 40 },
  dailyCard: {
    backgroundColor: Colors.warningLight,
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: '#FDE68A',
  },
  dailyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 12,
  },
  dailyBadgeText: { fontSize: 12, fontWeight: '700', color: '#D97706', textTransform: 'uppercase', letterSpacing: 0.5 },
  dailyEmoji: { fontSize: 36, marginBottom: 8 },
  dailyTitle: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary, marginBottom: 8 },
  dailyPreview: { fontSize: 14, color: Colors.textSecondary, lineHeight: 21 },
  helpBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF1F2',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#FECDD3',
    gap: 12,
  },
  helpText: { flex: 1 },
  helpTitle: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary },
  helpNumber: { fontSize: 15, fontWeight: '700', color: Colors.danger, marginTop: 2 },
  helpBadge: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    fontSize: 11,
    fontWeight: '700',
    color: Colors.danger,
  },
  tipCard: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 18,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  tipCardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  tipEmoji: { fontSize: 28 },
  categoryBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  categoryBadgeText: { fontSize: 11, fontWeight: '600' },
  tipTitle: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary, marginBottom: 6 },
  tipPreview: { fontSize: 13, color: Colors.textSecondary, lineHeight: 19 },
  readMore: { flexDirection: 'row', alignItems: 'center', marginTop: 10, gap: 2 },
  readMoreText: { fontSize: 12, fontWeight: '600', color: Colors.primaryLight },
  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
    maxHeight: '80%',
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 20,
  },
  modalEmoji: { fontSize: 48, marginBottom: 12 },
  modalTitle: { fontSize: 22, fontWeight: '700', color: Colors.textPrimary, marginBottom: 12 },
  modalContent: { fontSize: 15, color: Colors.textPrimary, lineHeight: 24 },
  closeBtn: {
    marginTop: 20,
    backgroundColor: Colors.background,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  closeBtnText: { fontSize: 15, fontWeight: '600', color: Colors.textSecondary },
});

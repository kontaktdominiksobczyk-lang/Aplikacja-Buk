import React, {
  useRef,
  useEffect,
  useState,
  useCallback,
} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  ScrollView,
  Platform,
  Linking,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Colors } from '@/constants/colors';

type Mode = 'menu' | 'breathing' | 'grounding' | 'timer';

// ─── Breathing ────────────────────────────────────────────────────────────────
type BreathPhase = {
  label: string;
  sublabel: string;
  duration: number;
  targetScale: number;
  color: string;
};

const BREATH_PHASES: BreathPhase[] = [
  { label: 'Wdech', sublabel: 'Nabierz powietrza powoli...', duration: 4000, targetScale: 1.35, color: '#BAE6FD' },
  { label: 'Zatrzymaj', sublabel: 'Trzymaj oddech...', duration: 4000, targetScale: 1.35, color: '#7DD3FC' },
  { label: 'Wydech', sublabel: 'Wypuszczaj powoli...', duration: 4000, targetScale: 1.0, color: '#3B82F6' },
  { label: 'Zatrzymaj', sublabel: 'Chwila spokoju...', duration: 4000, targetScale: 1.0, color: '#60A5FA' },
];

const TOTAL_CYCLES = 5;

function BreathingScreen({ onDone }: { onDone: () => void }) {
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [cycle, setCycle] = useState(1);
  const [finished, setFinished] = useState(false);
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(0.4)).current;
  const animRef = useRef<Animated.CompositeAnimation | null>(null);

  const runPhase = useCallback((idx: number, currentCycle: number) => {
    const phase = BREATH_PHASES[idx];
    animRef.current = Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: phase.targetScale,
        duration: phase.duration,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: phase.targetScale > 1.1 ? 0.8 : 0.4,
        duration: phase.duration,
        useNativeDriver: true,
      }),
    ]);
    animRef.current.start(({ finished: done }) => {
      if (!done) return;
      const nextIdx = (idx + 1) % BREATH_PHASES.length;
      const nextCycle = nextIdx === 0 ? currentCycle + 1 : currentCycle;
      if (nextIdx === 0 && currentCycle >= TOTAL_CYCLES) {
        setFinished(true);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        return;
      }
      if (nextIdx === 0) setCycle(nextCycle);
      setPhaseIndex(nextIdx);
      runPhase(nextIdx, nextCycle);
    });
  }, [scaleAnim, opacityAnim]);

  useEffect(() => {
    runPhase(0, 1);
    return () => animRef.current?.stop();
  }, []);

  const phase = BREATH_PHASES[phaseIndex];

  if (finished) {
    return (
      <View style={styles.doneContainer}>
        <Text style={styles.doneEmoji}>🌟</Text>
        <Text style={styles.doneTitle}>Świetnie!</Text>
        <Text style={styles.doneText}>
          Ukończyłeś {TOTAL_CYCLES} cykli oddechowych. Twój układ nerwowy się uspokoił.
          Jak teraz się czujesz?
        </Text>
        <TouchableOpacity style={styles.doneBtn} onPress={onDone}>
          <Text style={styles.doneBtnText}>Wróć do menu SOS</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.breathingContainer}>
      <Text style={styles.breathingTitle}>Ćwiczenie oddechowe</Text>
      <Text style={styles.breathingSubtitle}>Pudełkowy oddech · 4-4-4-4</Text>

      <View style={styles.circleWrapper}>
        <Animated.View
          style={[
            styles.circleOuter,
            { opacity: opacityAnim, transform: [{ scale: scaleAnim }] },
          ]}
        />
        <Animated.View
          style={[
            styles.circleInner,
            { transform: [{ scale: scaleAnim }] },
          ]}
        >
          <Text style={styles.phaseLabel}>{phase.label}</Text>
        </Animated.View>
      </View>

      <Text style={styles.phaseSublabel}>{phase.sublabel}</Text>

      <View style={styles.cycleRow}>
        {Array.from({ length: TOTAL_CYCLES }).map((_, i) => (
          <View
            key={i}
            style={[styles.cycleDot, i < cycle && styles.cycleDotDone]}
          />
        ))}
      </View>
      <Text style={styles.cycleLabel}>Cykl {cycle} z {TOTAL_CYCLES}</Text>
    </View>
  );
}

// ─── Grounding ────────────────────────────────────────────────────────────────
const GROUNDING_STEPS = [
  {
    number: 5,
    sense: 'WIDZISZ',
    icon: '👁️',
    instruction:
      'Spójrz powoli wokół. Nazwij 5 rzeczy które teraz widzisz – cokolwiek: krzesło, okno, buty...',
  },
  {
    number: 4,
    sense: 'CZUJESZ',
    icon: '✋',
    instruction:
      'Dotknij 4 rzeczy w zasięgu ręki. Poczuj ich teksturę – gładkie, szorstkie, twarde, miękkie.',
  },
  {
    number: 3,
    sense: 'SŁYSZYSZ',
    icon: '👂',
    instruction:
      'Zamknij oczy i wsłuchaj się. Jakie 3 dźwięki docierają do Ciebie? Odległe, bliskie, ciche...',
  },
  {
    number: 2,
    sense: 'WĄCHASZ',
    icon: '👃',
    instruction:
      'Weź głęboki oddech przez nos. Poczuj zapachy wokół lub przypomnij sobie 2 ulubione zapachy.',
  },
  {
    number: 1,
    sense: 'SMAKUJESZ',
    icon: '👅',
    instruction:
      'Weź łyk wody lub zwróć uwagę na smak w ustach. Skup się wyłącznie na tym jednym doznaniu.',
  },
];

function GroundingScreen({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState(0);
  const [finished, setFinished] = useState(false);

  function nextStep() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (step >= GROUNDING_STEPS.length - 1) {
      setFinished(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      setStep(step + 1);
    }
  }

  if (finished) {
    return (
      <View style={styles.doneContainer}>
        <Text style={styles.doneEmoji}>🌳</Text>
        <Text style={styles.doneTitle}>Jesteś tu i teraz</Text>
        <Text style={styles.doneText}>
          Uziemienie pomogło Ci wrócić do chwili obecnej. Pokusa to tylko myśl – i minęła.
        </Text>
        <TouchableOpacity style={styles.doneBtn} onPress={onDone}>
          <Text style={styles.doneBtnText}>Wróć do menu SOS</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const current = GROUNDING_STEPS[step];

  return (
    <ScrollView contentContainerStyle={styles.groundingContainer}>
      <Text style={styles.groundingTitle}>Technika uziemienia</Text>
      <Text style={styles.groundingSubtitle}>5-4-3-2-1 · Powrót do chwili obecnej</Text>

      {/* Progress */}
      <View style={styles.groundingProgress}>
        {GROUNDING_STEPS.map((s, i) => (
          <View
            key={i}
            style={[
              styles.groundingDot,
              i < step && styles.groundingDotDone,
              i === step && styles.groundingDotActive,
            ]}
          >
            {i < step && <Ionicons name="checkmark" size={12} color="#FFF" />}
          </View>
        ))}
      </View>

      {/* Current step card */}
      <View style={styles.groundingCard}>
        <Text style={styles.groundingNumber}>{current.number}</Text>
        <Text style={styles.groundingIcon}>{current.icon}</Text>
        <Text style={styles.groundingSense}>rzeczy które {current.sense}</Text>
        <Text style={styles.groundingInstruction}>{current.instruction}</Text>
      </View>

      <TouchableOpacity style={styles.groundingBtn} onPress={nextStep}>
        <Text style={styles.groundingBtnText}>
          {step < GROUNDING_STEPS.length - 1 ? 'Gotowe → dalej' : 'Ukończ ćwiczenie'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

// ─── Timer ────────────────────────────────────────────────────────────────────
const TIMER_SECONDS = 15 * 60;

const TIMER_MESSAGES = [
  { at: TIMER_SECONDS, text: 'Nie musisz walczyć z pokusą. Wystarczy poczekać aż minie.' },
  { at: 600, text: 'Dobrze sobie radzisz. Fala pokusy już opada.' },
  { at: 300, text: 'Jeszcze 5 minut. Jesteś silniejszy niż ta chwila.' },
  { at: 60, text: 'Prawie! Pokusa nie miała racji.' },
  { at: 0, text: 'Zrobiłeś to. Pokusa przeminęła – tak jak zawsze.' },
];

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function TimerScreen({ onDone }: { onDone: () => void }) {
  const [secondsLeft, setSecondsLeft] = useState(TIMER_SECONDS);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (finished) return;
    const interval = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(interval);
          setFinished(true);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [finished]);

  const progress = 1 - secondsLeft / TIMER_SECONDS;
  const currentMessage =
    [...TIMER_MESSAGES].reverse().find((m) => secondsLeft <= m.at)?.text ??
    TIMER_MESSAGES[0].text;

  if (finished) {
    return (
      <View style={styles.doneContainer}>
        <Text style={styles.doneEmoji}>🏆</Text>
        <Text style={styles.doneTitle}>Wygrałeś!</Text>
        <Text style={styles.doneText}>
          Pokusa przeminęła – tak jak zawsze. Twój mózg uczył się właśnie, że możesz jej się oprzeć.
        </Text>
        <TouchableOpacity style={styles.doneBtn} onPress={onDone}>
          <Text style={styles.doneBtnText}>Wróć do menu SOS</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.timerContainer}>
      <Text style={styles.timerTitle}>Odczekaj 15 minut</Text>
      <Text style={styles.timerSubtitle}>Fala pokusy mija w ciągu 15–30 minut</Text>

      {/* Countdown ring */}
      <View style={styles.timerRingWrapper}>
        <View style={styles.timerRingBg} />
        <View style={styles.timerRingCenter}>
          <Text style={styles.timerValue}>{formatTime(secondsLeft)}</Text>
          <Text style={styles.timerRemaining}>pozostało</Text>
        </View>
        {/* Simple progress bar instead of SVG ring */}
        <View style={styles.timerProgressBg}>
          <View style={[styles.timerProgressFill, { width: `${progress * 100}%` }]} />
        </View>
      </View>

      <View style={styles.timerMessageCard}>
        <Text style={styles.timerMessage}>"{currentMessage}"</Text>
      </View>

      <TouchableOpacity style={styles.timerSkipBtn} onPress={() => { setFinished(true); }}>
        <Text style={styles.timerSkipText}>Pokusa minęła — zakończ wcześniej</Text>
      </TouchableOpacity>
    </View>
  );
}

// ─── Menu ─────────────────────────────────────────────────────────────────────
function MenuScreen({ onSelect }: { onSelect: (mode: Exclude<Mode, 'menu'>) => void }) {
  return (
    <ScrollView contentContainerStyle={styles.menuContainer}>
      <Text style={styles.menuTitle}>Jesteś bezpieczny.</Text>
      <Text style={styles.menuSubtitle}>
        Pokusa to tylko myśl – i ona minie. Wybierz technikę, która pomoże Ci przez nią przejść.
      </Text>

      <TouchableOpacity
        style={[styles.techniqueCard, { borderLeftColor: '#3B82F6' }]}
        onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onSelect('breathing'); }}
        activeOpacity={0.85}
      >
        <View style={[styles.techniqueIcon, { backgroundColor: '#DBEAFE' }]}>
          <Text style={styles.techniqueEmoji}>🫁</Text>
        </View>
        <View style={styles.techniqueText}>
          <Text style={styles.techniqueTitle}>Ćwiczenie oddechowe</Text>
          <Text style={styles.techniqueDesc}>Pudełkowy oddech 4-4-4-4 · 5 cykli · ~5 minut</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.techniqueCard, { borderLeftColor: '#059669' }]}
        onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onSelect('grounding'); }}
        activeOpacity={0.85}
      >
        <View style={[styles.techniqueIcon, { backgroundColor: '#D1FAE5' }]}>
          <Text style={styles.techniqueEmoji}>🌳</Text>
        </View>
        <View style={styles.techniqueText}>
          <Text style={styles.techniqueTitle}>Uziemienie 5-4-3-2-1</Text>
          <Text style={styles.techniqueDesc}>Wróć do chwili obecnej przez 5 zmysłów</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.techniqueCard, { borderLeftColor: '#7C3AED' }]}
        onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onSelect('timer'); }}
        activeOpacity={0.85}
      >
        <View style={[styles.techniqueIcon, { backgroundColor: '#EDE9FE' }]}>
          <Text style={styles.techniqueEmoji}>⏱️</Text>
        </View>
        <View style={styles.techniqueText}>
          <Text style={styles.techniqueTitle}>Odczekaj 15 minut</Text>
          <Text style={styles.techniqueDesc}>Fala pokusy zawsze mija. Odliczamy razem.</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
      </TouchableOpacity>

      {/* Emergency resources */}
      <View style={styles.resourcesCard}>
        <Text style={styles.resourcesTitle}>Potrzebujesz kogoś do rozmowy?</Text>
        <TouchableOpacity
          style={styles.phoneBtn}
          onPress={() => Linking.openURL('tel:116123')}
        >
          <Ionicons name="call" size={20} color="#FFFFFF" />
          <Text style={styles.phoneBtnText}>Zadzwoń: 116 123</Text>
          <Text style={styles.phoneBtnSub}>Telefon Zaufania · całą dobę · bezpłatny</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

// ─── Root SOS screen ──────────────────────────────────────────────────────────
export default function SOSScreen() {
  const [mode, setMode] = useState<Mode>('menu');

  const title = {
    menu: '🆘 Tryb SOS',
    breathing: '🫁 Oddychanie',
    grounding: '🌳 Uziemienie',
    timer: '⏱️ Timer',
  }[mode];

  return (
    <LinearGradient colors={['#EFF6FF', '#F0FDF4', '#EFF6FF']} style={styles.root}>
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        {/* Header */}
        <View style={styles.header}>
          {mode !== 'menu' ? (
            <TouchableOpacity onPress={() => setMode('menu')} style={styles.backBtn}>
              <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
            </TouchableOpacity>
          ) : (
            <View style={styles.backBtn} />
          )}
          <Text style={styles.headerTitle}>{title}</Text>
          <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
            <Ionicons name="close" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
        </View>

        {/* Content */}
        {mode === 'menu' && <MenuScreen onSelect={setMode} />}
        {mode === 'breathing' && <BreathingScreen onDone={() => setMode('menu')} />}
        {mode === 'grounding' && <GroundingScreen onDone={() => setMode('menu')} />}
        {mode === 'timer' && <TimerScreen onDone={() => setMode('menu')} />}
      </SafeAreaView>
    </LinearGradient>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  closeBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'flex-end' },
  headerTitle: { fontSize: 17, fontWeight: '700', color: Colors.textPrimary },

  // Menu
  menuContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  menuTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.textPrimary,
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 8,
  },
  menuSubtitle: {
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 28,
  },
  techniqueCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    gap: 12,
  },
  techniqueIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  techniqueEmoji: { fontSize: 26 },
  techniqueText: { flex: 1 },
  techniqueTitle: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary },
  techniqueDesc: { fontSize: 12, color: Colors.textSecondary, marginTop: 3, lineHeight: 17 },
  resourcesCard: {
    backgroundColor: '#FFF1F2',
    borderRadius: 16,
    padding: 20,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#FECDD3',
    alignItems: 'center',
  },
  resourcesTitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 12,
    fontWeight: '500',
  },
  phoneBtn: {
    backgroundColor: Colors.danger,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 24,
    alignItems: 'center',
    flexDirection: 'column',
    gap: 2,
    width: '100%',
  },
  phoneBtnText: { color: '#FFFFFF', fontSize: 18, fontWeight: '800' },
  phoneBtnSub: { color: 'rgba(255,255,255,0.8)', fontSize: 12 },

  // Breathing
  breathingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  breathingTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  breathingSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 40,
  },
  circleWrapper: {
    width: 220,
    height: 220,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  circleOuter: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: '#BAE6FD',
  },
  circleInner: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: '#2563EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  phaseLabel: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  phaseSublabel: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginBottom: 32,
    textAlign: 'center',
  },
  cycleRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 8,
  },
  cycleDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.border,
  },
  cycleDotDone: { backgroundColor: Colors.primary },
  cycleLabel: { fontSize: 14, color: Colors.textSecondary },

  // Grounding
  groundingContainer: {
    padding: 20,
    paddingBottom: 40,
    alignItems: 'center',
  },
  groundingTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 4,
    marginTop: 8,
  },
  groundingSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 24,
  },
  groundingProgress: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 28,
  },
  groundingDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  groundingDotDone: { backgroundColor: Colors.success },
  groundingDotActive: {
    backgroundColor: Colors.primary,
    transform: [{ scale: 1.2 }],
  },
  groundingCard: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    marginBottom: 24,
  },
  groundingNumber: {
    fontSize: 72,
    fontWeight: '800',
    color: Colors.primary,
    lineHeight: 80,
  },
  groundingIcon: { fontSize: 36, marginBottom: 8 },
  groundingSense: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 16,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  groundingInstruction: {
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 23,
  },
  groundingBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 32,
    width: '100%',
    alignItems: 'center',
  },
  groundingBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },

  // Timer
  timerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  timerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  timerSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 40,
    textAlign: 'center',
  },
  timerRingWrapper: {
    alignItems: 'center',
    marginBottom: 32,
    width: '100%',
  },
  timerRingBg: {
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 8,
    borderColor: Colors.border,
    position: 'absolute',
    top: 0,
  },
  timerRingCenter: {
    width: 180,
    height: 180,
    borderRadius: 90,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timerValue: {
    fontSize: 48,
    fontWeight: '800',
    color: Colors.primary,
  },
  timerRemaining: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  timerProgressBg: {
    width: '100%',
    height: 8,
    backgroundColor: Colors.border,
    borderRadius: 4,
    marginTop: 24,
    overflow: 'hidden',
  },
  timerProgressFill: {
    height: 8,
    backgroundColor: Colors.primary,
    borderRadius: 4,
  },
  timerMessageCard: {
    backgroundColor: Colors.primaryVeryLight,
    borderRadius: 16,
    padding: 20,
    width: '100%',
    marginBottom: 20,
  },
  timerMessage: {
    fontSize: 15,
    color: Colors.textPrimary,
    textAlign: 'center',
    fontStyle: 'italic',
    lineHeight: 22,
  },
  timerSkipBtn: {
    padding: 12,
  },
  timerSkipText: {
    fontSize: 14,
    color: Colors.success,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },

  // Done screen
  doneContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  doneEmoji: { fontSize: 72, marginBottom: 16 },
  doneTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: 12,
  },
  doneText: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  doneBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 32,
  },
  doneBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});

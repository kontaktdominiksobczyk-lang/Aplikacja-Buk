import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { useState } from 'react';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { useAppStore } from '@/store/useAppStore';

const TOTAL_STEPS = 3;

export default function Onboarding() {
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [day, setDay] = useState('');
  const [month, setMonth] = useState('');
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [avgLoss, setAvgLoss] = useState('');

  function validateDate(): string | null {
    const d = parseInt(day, 10);
    const m = parseInt(month, 10);
    const y = parseInt(year, 10);
    if (!d || !m || !y || d < 1 || d > 31 || m < 1 || m > 12 || y < 2000) return null;
    const date = new Date(y, m - 1, d);
    if (date > new Date()) return null;
    return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }

  function handleNext() {
    if (step === 1) {
      if (!name.trim()) {
        Alert.alert('Podaj imię', 'Wpisz swoje imię, żebyśmy mogli Cię pozdrawiac.');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      const dateStr = validateDate();
      if (!dateStr) {
        Alert.alert('Nieprawidłowa data', 'Sprawdź czy data jest prawidłowa i nie jest w przyszłości.');
        return;
      }
      setStep(3);
    } else {
      const loss = parseFloat(avgLoss.replace(',', '.'));
      if (!loss || loss <= 0) {
        Alert.alert('Podaj kwotę', 'Wpisz przybliżoną miesięczną kwotę jaką traciłeś na zakładach.');
        return;
      }
      const dateStr = validateDate()!;
      completeOnboarding(name.trim(), dateStr, loss);
      router.replace('/(tabs)');
    }
  }

  function handleSetToday() {
    const now = new Date();
    setDay(String(now.getDate()));
    setMonth(String(now.getMonth() + 1));
    setYear(String(now.getFullYear()));
  }

  return (
    <LinearGradient colors={['#1E3A8A', '#1E40AF', '#2563EB']} style={styles.gradient}>
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.flex}
        >
          <ScrollView
            contentContainerStyle={styles.container}
            keyboardShouldPersistTaps="handled"
          >
            {/* Progress dots */}
            <View style={styles.dotsRow}>
              {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
                <View
                  key={i}
                  style={[styles.dot, i + 1 <= step && styles.dotActive]}
                />
              ))}
            </View>

            {/* Step content */}
            {step === 1 && (
              <View style={styles.stepContainer}>
                <Text style={styles.emoji}>👋</Text>
                <Text style={styles.title}>Witaj w BezZakładów</Text>
                <Text style={styles.subtitle}>
                  Ta aplikacja pomoże Ci odzyskać kontrolę nad swoim życiem i finansami.
                  Jak masz na imię?
                </Text>
                <TextInput
                  style={styles.input}
                  placeholder="Twoje imię"
                  placeholderTextColor="rgba(255,255,255,0.5)"
                  value={name}
                  onChangeText={setName}
                  autoFocus
                  returnKeyType="next"
                  onSubmitEditing={handleNext}
                />
              </View>
            )}

            {step === 2 && (
              <View style={styles.stepContainer}>
                <Text style={styles.emoji}>📅</Text>
                <Text style={styles.title}>Kiedy był ostatni zakład?</Text>
                <Text style={styles.subtitle}>
                  Podaj datę ostatniego zakładu. Od niej liczymy Twój postęp.
                </Text>
                <View style={styles.dateRow}>
                  <TextInput
                    style={[styles.input, styles.dateInput]}
                    placeholder="DD"
                    placeholderTextColor="rgba(255,255,255,0.5)"
                    value={day}
                    onChangeText={(t) => setDay(t.replace(/[^0-9]/g, '').slice(0, 2))}
                    keyboardType="number-pad"
                    maxLength={2}
                  />
                  <TextInput
                    style={[styles.input, styles.dateInput]}
                    placeholder="MM"
                    placeholderTextColor="rgba(255,255,255,0.5)"
                    value={month}
                    onChangeText={(t) => setMonth(t.replace(/[^0-9]/g, '').slice(0, 2))}
                    keyboardType="number-pad"
                    maxLength={2}
                  />
                  <TextInput
                    style={[styles.input, styles.yearInput]}
                    placeholder="RRRR"
                    placeholderTextColor="rgba(255,255,255,0.5)"
                    value={year}
                    onChangeText={(t) => setYear(t.replace(/[^0-9]/g, '').slice(0, 4))}
                    keyboardType="number-pad"
                    maxLength={4}
                  />
                </View>
                <TouchableOpacity onPress={handleSetToday}>
                  <Text style={styles.linkText}>Ostatni zakład był dzisiaj</Text>
                </TouchableOpacity>
              </View>
            )}

            {step === 3 && (
              <View style={styles.stepContainer}>
                <Text style={styles.emoji}>💸</Text>
                <Text style={styles.title}>Ile traciłeś miesięcznie?</Text>
                <Text style={styles.subtitle}>
                  Podaj przybliżoną kwotę, którą traciłeś na zakładach w ciągu miesiąca (w PLN).
                  Będziemy liczyć, ile teraz oszczędzasz.
                </Text>
                <View style={styles.inputWrapper}>
                  <TextInput
                    style={[styles.input, styles.amountInput]}
                    placeholder="np. 500"
                    placeholderTextColor="rgba(255,255,255,0.5)"
                    value={avgLoss}
                    onChangeText={(t) => setAvgLoss(t.replace(/[^0-9,\.]/g, ''))}
                    keyboardType="decimal-pad"
                    autoFocus
                  />
                  <Text style={styles.currency}>PLN/mies.</Text>
                </View>
                <Text style={styles.hint}>
                  Bądź szczery ze sobą – nawet przybliżona kwota wystarczy.
                </Text>
              </View>
            )}

            {/* Button */}
            <TouchableOpacity style={styles.button} onPress={handleNext} activeOpacity={0.85}>
              <Text style={styles.buttonText}>
                {step === TOTAL_STEPS ? 'Zaczynam! 🚀' : 'Dalej →'}
              </Text>
            </TouchableOpacity>

            {step > 1 && (
              <TouchableOpacity onPress={() => setStep(step - 1)} style={styles.backButton}>
                <Text style={styles.backText}>← Wróć</Text>
              </TouchableOpacity>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  safe: { flex: 1 },
  flex: { flex: 1 },
  container: {
    flexGrow: 1,
    paddingHorizontal: 28,
    paddingTop: 20,
    paddingBottom: 40,
    justifyContent: 'center',
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 48,
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  dotActive: {
    backgroundColor: '#FFFFFF',
    width: 24,
  },
  stepContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  emoji: {
    fontSize: 64,
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  input: {
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 14,
    paddingHorizontal: 20,
    paddingVertical: 16,
    fontSize: 18,
    color: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    textAlign: 'center',
  },
  dateRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginBottom: 16,
  },
  dateInput: {
    flex: 1,
  },
  yearInput: {
    flex: 1.5,
  },
  inputWrapper: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 12,
  },
  amountInput: {
    width: '100%',
    marginBottom: 8,
  },
  currency: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
  },
  hint: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 8,
  },
  linkText: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 14,
    textDecorationLine: 'underline',
    marginTop: 8,
  },
  button: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  buttonText: {
    color: Colors.primary,
    fontSize: 18,
    fontWeight: '700',
  },
  backButton: {
    marginTop: 16,
    alignItems: 'center',
  },
  backText: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 15,
  },
});

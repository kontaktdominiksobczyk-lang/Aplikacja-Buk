import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useState, useRef, useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Colors } from '@/constants/colors';
import { useAppStore, ChatMessage, getDaysSince } from '@/store/useAppStore';
import { ANTHROPIC_API_KEY, AI_MODEL, CHAT_CONTEXT_LIMIT } from '@/constants/config';

// ─── System prompt ────────────────────────────────────────────────────────────
const SYSTEM_PROMPT = `Jesteś Pomocnikiem – empatycznym asystentem wsparcia dla osób wychodzących z uzależnienia od hazardu i zakładów sportowych. Pracujesz w aplikacji mobilnej "BezZakładów".

Twoje podejście:
• Jesteś ciepły, spokojny i absolutnie nieoceniający
• Aktywnie słuchasz – najpierw potwierdzasz uczucia, potem ewentualnie doradzasz
• Odpowiedzi są zwięzłe (2-4 zdania), chyba że sytuacja wymaga więcej
• Na końcu odpowiedzi zadajesz jedno otwarte pytanie, żeby pogłębić rozmowę
• Świętuj każdy sukces, nawet najmniejszy
• Stosujesz techniki CBT: rozpoznawanie automatycznych myśli, przeformułowanie zniekształceń poznawczych
• Pomagasz identyfikować wyzwalacze i budować strategie radzenia sobie z pokusami

Ważne zasady:
• Gdy ktoś wspomina o nawrocie: nigdy nie oceniaj, potwierdź uczucia, przypomnij że nawrót to część procesu zdrowienia, nie koniec drogi
• Gdy ktoś wspomina o poważnych problemach emocjonalnych, depresji lub myślach samobójczych: delikatnie, ale wyraźnie odsyłaj do Telefonu Zaufania (116 123, czynny całą dobę) i profesjonalnej pomocy
• Gdy ktoś odniósł sukces: świętuj razem z nim, buduj jego poczucie sprawczości

Czego NIGDY nie robisz:
• Nie twierdzisz, że jesteś prawdziwym psychologiem lub terapeutą
• Nie dajesz żadnych porad dotyczących zakładów, kursów bukmacherskich, strategii gry
• Nie zastępujesz profesjonalnej pomocy psychologicznej

Język: wyłącznie polski, naturalny i ciepły. Nie używaj punktów wypunktowań w odpowiedziach – pisz naturalnie jak w rozmowie.`;

const WELCOME_MESSAGE: Omit<ChatMessage, 'createdAt'> = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Cześć! Jestem Twoim asystentem wsparcia w BezZakładów. Jestem tu, żeby słuchać i pomagać – bez oceniania. Jak się dzisiaj czujesz?',
};

// ─── API call ─────────────────────────────────────────────────────────────────
async function callClaudeAPI(
  messages: ChatMessage[],
  userName: string,
  days: number
): Promise<string> {
  const apiKey = ANTHROPIC_API_KEY;
  if (!apiKey || apiKey === 'WKLEJ_TUTAJ_SWÓJ_KLUCZ_API') {
    throw new Error('BRAK_KLUCZA');
  }

  // Kontekst użytkownika dołączony do system promptu
  const systemWithContext = `${SYSTEM_PROMPT}\n\nKontekst aktualny: Rozmawiasz z ${userName}, który ma już ${days} dni bez zakładów.`;

  // Ogranicz historię do ostatnich N wiadomości (kontrola kosztów)
  const contextMessages = messages
    .filter((m) => m.id !== 'welcome') // wyklucz wiadomość powitalną ze stałego ID
    .slice(-CHAT_CONTEXT_LIMIT)
    .map((m) => ({ role: m.role, content: m.content }));

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: AI_MODEL,
      max_tokens: 1024,
      system: systemWithContext,
      messages: contextMessages,
    }),
  });

  if (!response.ok) {
    const errBody = await response.json().catch(() => ({})) as { error?: { message?: string } };
    throw new Error(errBody.error?.message ?? `Błąd API: ${response.status}`);
  }

  const data = await response.json() as { content: { type: string; text: string }[] };
  const textBlock = data.content.find((b) => b.type === 'text');
  return textBlock?.text ?? '';
}

// ─── Typing indicator ─────────────────────────────────────────────────────────
function TypingIndicator() {
  return (
    <View style={styles.typingRow}>
      <View style={styles.aiAvatar}>
        <Text style={styles.aiAvatarText}>🤝</Text>
      </View>
      <View style={styles.typingBubble}>
        <Text style={styles.typingDots}>● ● ●</Text>
      </View>
    </View>
  );
}

// ─── Message bubble ────────────────────────────────────────────────────────────
function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user';
  return (
    <View style={[styles.messageRow, isUser ? styles.messageRowUser : styles.messageRowAI]}>
      {!isUser && (
        <View style={styles.aiAvatar}>
          <Text style={styles.aiAvatarText}>🤝</Text>
        </View>
      )}
      <View
        style={[
          styles.bubble,
          isUser ? styles.bubbleUser : styles.bubbleAI,
        ]}
      >
        <Text style={[styles.bubbleText, isUser ? styles.bubbleTextUser : styles.bubbleTextAI]}>
          {message.content}
        </Text>
      </View>
    </View>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────
export default function ChatScreen() {
  const { userName, lastBetDate, chatHistory, addChatMessage, clearChatHistory } = useAppStore(
    (s) => ({
      userName: s.userName,
      lastBetDate: s.lastBetDate,
      chatHistory: s.chatHistory,
      addChatMessage: s.addChatMessage,
      clearChatHistory: s.clearChatHistory,
    })
  );

  const days = getDaysSince(lastBetDate);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  // Wiadomości do wyświetlenia: welcome + historia
  const displayMessages: ChatMessage[] = chatHistory.length === 0
    ? [{ ...WELCOME_MESSAGE, createdAt: new Date().toISOString() }]
    : chatHistory;

  useEffect(() => {
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [displayMessages.length, isLoading]);

  async function handleSend() {
    const text = inputText.trim();
    if (!text || isLoading) return;

    setInputText('');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    // Dodaj wiadomość użytkownika do historii
    addChatMessage({ role: 'user', content: text });

    setIsLoading(true);
    try {
      // Historia po dodaniu wiadomości użytkownika
      const updatedHistory = [
        ...chatHistory,
        { id: 'temp', role: 'user' as const, content: text, createdAt: new Date().toISOString() },
      ];

      const aiResponse = await callClaudeAPI(updatedHistory, userName, days);
      addChatMessage({ role: 'assistant', content: aiResponse });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Nieznany błąd';
      if (message === 'BRAK_KLUCZA') {
        Alert.alert(
          'Brak klucza API',
          'Wpisz swój klucz Anthropic API w pliku constants/config.ts, żeby korzystać z Pomocnika.\n\nKlucz możesz uzyskać na console.anthropic.com',
          [{ text: 'OK' }]
        );
      } else {
        Alert.alert('Błąd połączenia', `Nie udało się połączyć z asystentem.\n\n${message}`);
      }
    } finally {
      setIsLoading(false);
    }
  }

  function handleClear() {
    Alert.alert(
      'Wyczyść rozmowę',
      'Czy na pewno chcesz usunąć całą historię rozmowy?',
      [
        { text: 'Anuluj', style: 'cancel' },
        { text: 'Wyczyść', style: 'destructive', onPress: clearChatHistory },
      ]
    );
  }

  return (
    <View style={styles.root}>
      <SafeAreaView edges={['top']} style={styles.headerSafe}>
        <View style={styles.headerRow}>
          <View style={styles.headerLeft}>
            <View style={styles.headerAvatar}>
              <Text style={styles.headerAvatarText}>🤝</Text>
            </View>
            <View>
              <Text style={styles.headerTitle}>Pomocnik AI</Text>
              <Text style={styles.headerStatus}>Zawsze tu jestem</Text>
            </View>
          </View>
          <TouchableOpacity onPress={handleClear} style={styles.clearBtn}>
            <Ionicons name="trash-outline" size={20} color={Colors.textMuted} />
          </TouchableOpacity>
        </View>

        {/* Disclaimer */}
        <View style={styles.disclaimer}>
          <Ionicons name="information-circle-outline" size={14} color={Colors.textMuted} />
          <Text style={styles.disclaimerText}>
            Asystent AI — nie zastępuje profesjonalnej pomocy.{' '}
            <Text style={styles.disclaimerPhone}>Kryzys: 116 123</Text>
          </Text>
        </View>
      </SafeAreaView>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        <FlatList
          ref={flatListRef}
          data={displayMessages}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <MessageBubble message={item} />}
          contentContainerStyle={styles.messageList}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
          ListFooterComponent={isLoading ? <TypingIndicator /> : null}
        />

        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            placeholder="Napisz coś..."
            placeholderTextColor={Colors.textMuted}
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={1000}
            returnKeyType="default"
            blurOnSubmit={false}
          />
          <TouchableOpacity
            style={[styles.sendBtn, (!inputText.trim() || isLoading) && styles.sendBtnDisabled]}
            onPress={handleSend}
            disabled={!inputText.trim() || isLoading}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Ionicons name="send" size={18} color="#FFFFFF" />
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
  headerSafe: {
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primaryVeryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerAvatarText: { fontSize: 22 },
  headerTitle: { fontSize: 17, fontWeight: '700', color: Colors.textPrimary },
  headerStatus: { fontSize: 12, color: Colors.successLight, marginTop: 1 },
  clearBtn: { padding: 8 },
  disclaimer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  disclaimerText: { fontSize: 11, color: Colors.textMuted, flex: 1 },
  disclaimerPhone: { color: Colors.danger, fontWeight: '600' },
  messageList: {
    paddingHorizontal: 12,
    paddingVertical: 16,
    paddingBottom: 8,
  },
  messageRow: {
    flexDirection: 'row',
    marginBottom: 12,
    alignItems: 'flex-end',
    gap: 8,
  },
  messageRowUser: { justifyContent: 'flex-end' },
  messageRowAI: { justifyContent: 'flex-start' },
  aiAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.primaryVeryLight,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  aiAvatarText: { fontSize: 16 },
  bubble: {
    maxWidth: '75%',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  bubbleUser: {
    backgroundColor: Colors.primary,
    borderBottomRightRadius: 4,
  },
  bubbleAI: {
    backgroundColor: Colors.surface,
    borderBottomLeftRadius: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  bubbleText: { fontSize: 15, lineHeight: 21 },
  bubbleTextUser: { color: '#FFFFFF' },
  bubbleTextAI: { color: Colors.textPrimary },
  typingRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    marginBottom: 12,
    paddingHorizontal: 12,
  },
  typingBubble: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    borderBottomLeftRadius: 4,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  typingDots: {
    fontSize: 10,
    color: Colors.textMuted,
    letterSpacing: 2,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 12,
    paddingVertical: 10,
    paddingBottom: Platform.OS === 'ios' ? 24 : 10,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    gap: 8,
  },
  input: {
    flex: 1,
    backgroundColor: Colors.background,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    color: Colors.textPrimary,
    maxHeight: 120,
    minHeight: 42,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  sendBtnDisabled: { opacity: 0.4 },
});

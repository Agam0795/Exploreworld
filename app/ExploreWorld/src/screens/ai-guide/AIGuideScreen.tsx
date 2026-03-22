import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { sendMessage, Message } from '../../services/api/claude';
import { useHaptics } from '../../hooks/useHaptics';
import { useVoice } from '../../hooks/useVoice';
import { colors, spacing, typography, borderRadius, shadow } from '../../theme';

const QUICK_PROMPTS = [
  '🏛️ Plan a 3-day trip to Agra',
  '🌿 Best places in Kerala',
  '🍛 Local food in Jaipur',
  '⚠️ Safety tips for solo travel',
  '💰 Budget travel India tips',
  '📸 Best photo spots Goa',
];

const AIGuideScreen: React.FC = () => {
  const insets  = useSafeAreaInsets();
  const { light } = useHaptics();
  const { speak }  = useVoice();
  const listRef = useRef<FlatList>(null);

  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: "👋 Hi! I'm your ExploreWorld AI Guide. I can help you plan trips, find hidden gems, learn about local culture, and travel safely. What would you like to explore today?",
    },
  ]);
  const [input, setInput]         = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [streamBuffer, setStreamBuffer] = useState('');

  const scrollToBottom = () => {
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const sendMsg = useCallback(async (text: string) => {
    if (!text.trim() || isLoading) return;
    const userMsg: Message = { role: 'user', content: text.trim() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);
    setStreamBuffer('');
    light();
    scrollToBottom();

    // Optimistically add empty assistant message for streaming
    setMessages(prev => [...prev, { role: 'assistant', content: '' }]);

    try {
      let accumulated = '';
      await sendMessage(messages, text.trim(), (chunk) => {
        accumulated += chunk;
        setMessages(prev => {
          const copy = [...prev];
          copy[copy.length - 1] = { role: 'assistant', content: accumulated };
          return copy;
        });
        scrollToBottom();
      });
    } catch (err) {
      setMessages(prev => {
        const copy = [...prev];
        copy[copy.length - 1] = {
          role: 'assistant',
          content: '⚠️ Something went wrong. Please check your connection and try again.',
        };
        return copy;
      });
    } finally {
      setIsLoading(false);
      scrollToBottom();
    }
  }, [messages, isLoading]);

  const renderMessage = ({ item }: { item: Message }) => {
    const isAI = item.role === 'assistant';
    return (
      <View style={[styles.bubble, isAI ? styles.aiBubble : styles.userBubble]}>
        {isAI && (
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>🌍</Text>
          </View>
        )}
        <View style={[styles.bubbleBody, isAI ? styles.aiBubbleBody : styles.userBubbleBody]}>
          {item.content.length === 0
            ? <ActivityIndicator size="small" color={colors.emerald} />
            : <Text style={[styles.bubbleText, isAI ? styles.aiText : styles.userText]}>
                {item.content}
              </Text>
          }
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      {/* Header */}
      <LinearGradient
        colors={[colors.emerald, '#2d6a4f']}
        style={[styles.header, { paddingTop: insets.top + spacing[3] }]}
      >
        <View style={styles.headerAvatar}>
          <Text style={styles.headerAvatarText}>🌍</Text>
        </View>
        <View>
          <Text style={styles.headerTitle}>AI Travel Guide</Text>
          <Text style={styles.headerSub}>Powered by Claude · Always learning</Text>
        </View>
        <View style={[styles.onlineDot, { marginLeft: 'auto' }]} />
      </LinearGradient>

      {/* Messages */}
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(_, i) => String(i)}
        renderItem={renderMessage}
        contentContainerStyle={styles.messages}
        onContentSizeChange={scrollToBottom}
        showsVerticalScrollIndicator={false}
      />

      {/* Quick prompts */}
      {messages.length < 3 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.quickRow}
          style={styles.quickScroll}
        >
          {QUICK_PROMPTS.map(q => (
            <TouchableOpacity key={q} style={styles.quickChip} onPress={() => sendMsg(q)}>
              <Text style={styles.quickChipText}>{q}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* Input bar */}
      <View style={[styles.inputBar, { paddingBottom: insets.bottom + spacing[2] }]}>
        <TextInput
          style={styles.input}
          placeholder="Ask me anything about travel…"
          placeholderTextColor={colors.gray400}
          value={input}
          onChangeText={setInput}
          multiline
          maxLength={500}
          onSubmitEditing={() => sendMsg(input)}
        />
        <TouchableOpacity
          style={[styles.sendBtn, (!input.trim() || isLoading) && styles.sendBtnDisabled]}
          onPress={() => sendMsg(input)}
          disabled={!input.trim() || isLoading}
        >
          {isLoading
            ? <ActivityIndicator size="small" color={colors.white} />
            : <Text style={styles.sendBtnText}>▲</Text>
          }
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8faf8' },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[4],
    gap: spacing[3],
  },
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerAvatarText: { fontSize: 20 },
  headerTitle:      { ...typography.h4, color: colors.white },
  headerSub:        { ...typography.caption, color: 'rgba(255,255,255,0.8)', marginTop: 1 },
  onlineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#4ade80',
    borderWidth: 2,
    borderColor: colors.white,
  },

  messages: { padding: spacing[4], gap: spacing[3] },

  bubble: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing[2] },
  aiBubble:   { justifyContent: 'flex-start' },
  userBubble: { justifyContent: 'flex-end' },

  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.emeraldLight ?? '#d1fae5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 16 },

  bubbleBody: {
    maxWidth: '80%',
    borderRadius: borderRadius.lg,
    padding: spacing[3],
  },
  aiBubbleBody: {
    backgroundColor: colors.white,
    borderBottomLeftRadius: 4,
    ...shadow.sm,
  },
  userBubbleBody: {
    backgroundColor: colors.emerald,
    borderBottomRightRadius: 4,
  },
  bubbleText: { ...typography.body, lineHeight: 20 },
  aiText:     { color: colors.textPrimary },
  userText:   { color: colors.white },

  quickScroll: { maxHeight: 50 },
  quickRow:    { paddingHorizontal: spacing[4], gap: spacing[2], paddingVertical: spacing[2] },
  quickChip: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    borderWidth: 1,
    borderColor: colors.emeraldLight ?? '#bbf7d0',
    ...shadow.sm,
  },
  quickChipText: { ...typography.caption, color: colors.emerald, fontWeight: '600' },

  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing[2],
    paddingHorizontal: spacing[4],
    paddingTop: spacing[3],
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderColor: colors.gray100,
  },
  input: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: colors.gray200,
    borderRadius: borderRadius.xl,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    ...typography.body,
    color: colors.textPrimary,
    maxHeight: 100,
    backgroundColor: colors.surface,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.emerald,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: { backgroundColor: colors.gray200 },
  sendBtnText: { color: colors.white, fontSize: 18, fontWeight: '700' },
});

export default AIGuideScreen;

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { addEntry, updateEntry } from '../../store/slices/journalSlice';
import { journalEntries as mockEntries } from '../../constants/mockData';
import { colors, spacing, typography, borderRadius, shadow } from '../../theme';

type Params = { mode: 'create' | 'view' | 'edit'; entryId?: string };

const MOODS = [
  { key: 'amazing', emoji: '🤩', label: 'Amazing' },
  { key: 'happy',   emoji: '😊', label: 'Happy'   },
  { key: 'neutral', emoji: '😐', label: 'Neutral'  },
  { key: 'tired',   emoji: '😴', label: 'Tired'    },
];

const JournalEntryScreen: React.FC = () => {
  const route    = useRoute<RouteProp<Record<string, Params>, string>>();
  const nav      = useNavigation<any>();
  const insets   = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const { entries } = useAppSelector(s => s.journal);

  const { mode, entryId } = route.params ?? { mode: 'create' };
  const existing = [...mockEntries, ...entries].find(e => e.id === entryId) as any;

  const [title,    setTitle]    = useState(existing?.title    ?? '');
  const [location, setLocation] = useState(existing?.location ?? '');
  const [content,  setContent]  = useState(existing?.content  ?? '');
  const [mood,     setMood]     = useState(existing?.mood     ?? 'happy');
  const [tags,     setTagsStr]  = useState(existing?.tags?.join(', ') ?? '');
  const [isEditing, setIsEditing] = useState(mode === 'create' || mode === 'edit');

  const handleSave = () => {
    if (!title.trim()) {
      Alert.alert('Missing title', 'Please add a title for your entry.');
      return;
    }
    const parsedTags = tags.split(',').map((t: string) => t.trim()).filter(Boolean);
    if (mode === 'create') {
      dispatch(addEntry({
        id: `JE${Date.now()}`,
        tripId:   '',
        tripName: '',
        title:    title.trim(),
        location: location.trim(),
        content:  content.trim(),
        mood,
        tags:     parsedTags,
        date:     new Date().toISOString().split('T')[0],
        photos:   [],
        weather:  '',
        createdAt: new Date().toISOString(),
      }));
    } else {
      dispatch(updateEntry({
        ...(existing ?? {}),
        id: entryId!,
        tripId:   existing?.tripId   ?? '',
        tripName: existing?.tripName ?? '',
        date:     existing?.date     ?? new Date().toISOString().split('T')[0],
        photos:   existing?.photos   ?? [],
        weather:  existing?.weather  ?? '',
        title:    title.trim(),
        location: location.trim(),
        content:  content.trim(),
        mood,
        tags: parsedTags,
      }));
    }
    nav.goBack();
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + spacing[2] }]}>
        <TouchableOpacity onPress={() => nav.goBack()}>
          <Text style={styles.backBtnText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {mode === 'create' ? 'New Entry' : isEditing ? 'Edit Entry' : 'Journal Entry'}
        </Text>
        {isEditing ? (
          <TouchableOpacity onPress={handleSave}>
            <Text style={styles.saveText}>Save</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity onPress={() => setIsEditing(true)}>
            <Text style={styles.editText}>Edit</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        contentContainerStyle={{ padding: spacing[5], paddingBottom: insets.bottom + spacing[10] }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Title */}
        <TextInput
          style={styles.titleInput}
          placeholder="Give your memory a title…"
          placeholderTextColor={colors.gray400}
          value={title}
          onChangeText={setTitle}
          editable={isEditing}
          multiline={false}
        />

        {/* Location */}
        <View style={styles.locationRow}>
          <Text style={styles.locationPin}>📍</Text>
          <TextInput
            style={styles.locationInput}
            placeholder="Where were you?"
            placeholderTextColor={colors.gray400}
            value={location}
            onChangeText={setLocation}
            editable={isEditing}
          />
        </View>

        {/* Mood selector */}
        <Text style={styles.sectionLabel}>How did you feel?</Text>
        <View style={styles.moodsRow}>
          {MOODS.map(m => (
            <TouchableOpacity
              key={m.key}
              style={[styles.moodBtn, mood === m.key && styles.moodBtnActive]}
              onPress={() => isEditing && setMood(m.key)}
            >
              <Text style={styles.moodEmoji}>{m.emoji}</Text>
              <Text style={[styles.moodLabel, mood === m.key && styles.moodLabelActive]}>{m.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Content */}
        <Text style={styles.sectionLabel}>Write your story</Text>
        <TextInput
          style={[styles.contentInput, !isEditing && styles.contentReadonly]}
          placeholder="What happened today? What did you see, taste, feel?"
          placeholderTextColor={colors.gray400}
          value={content}
          onChangeText={setContent}
          multiline
          numberOfLines={10}
          editable={isEditing}
          textAlignVertical="top"
        />

        {/* Tags */}
        <Text style={styles.sectionLabel}>Tags (comma separated)</Text>
        <TextInput
          style={styles.tagsInput}
          placeholder="e.g. beaches, sunset, food"
          placeholderTextColor={colors.gray400}
          value={tags}
          onChangeText={setTagsStr}
          editable={isEditing}
        />

        {/* Photos placeholder */}
        {isEditing && (
          <View style={styles.photoPlaceholder}>
            <Text style={styles.photoPlaceholderIcon}>📷</Text>
            <Text style={styles.photoPlaceholderText}>Tap to add photos</Text>
          </View>
        )}

        {/* Date marker */}
        <Text style={styles.dateText}>
          {existing?.date ? `Written on ${existing.date}` : `Today, ${new Date().toLocaleDateString()}`}
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.white },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[3],
    borderBottomWidth: 1,
    borderColor: colors.gray100,
  },
  backBtnText: { ...typography.body, color: colors.textSecondary },
  headerTitle: { ...typography.h4, color: colors.textPrimary },
  saveText:    { ...typography.label, color: colors.emerald },
  editText:    { ...typography.label, color: '#7c3aed' },

  titleInput: {
    ...typography.h3,
    color: colors.textPrimary,
    borderBottomWidth: 1,
    borderColor: colors.gray100,
    paddingVertical: spacing[3],
    marginBottom: spacing[4],
  },

  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    marginBottom: spacing[5],
  },
  locationPin:   { fontSize: 16 },
  locationInput: {
    ...typography.body,
    color: colors.textSecondary,
    flex: 1,
    borderBottomWidth: 1,
    borderColor: colors.gray100,
    paddingVertical: spacing[2],
  },

  sectionLabel: { ...typography.label, color: colors.textSecondary, marginBottom: spacing[3] },

  moodsRow: { flexDirection: 'row', gap: spacing[2], marginBottom: spacing[5] },
  moodBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing[3],
    borderRadius: borderRadius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: 'transparent',
    gap: 4,
  },
  moodBtnActive: { borderColor: '#7c3aed', backgroundColor: '#ede9fe' },
  moodEmoji:     { fontSize: 22 },
  moodLabel:     { ...typography.caption, color: colors.textSecondary },
  moodLabelActive: { color: '#7c3aed', fontWeight: '700' },

  contentInput: {
    borderWidth: 1.5,
    borderColor: colors.gray200,
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    ...typography.body,
    color: colors.textPrimary,
    minHeight: 200,
    marginBottom: spacing[5],
  },
  contentReadonly: { backgroundColor: colors.surface, borderColor: 'transparent' },

  tagsInput: {
    borderWidth: 1.5,
    borderColor: colors.gray200,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    ...typography.body,
    color: colors.textPrimary,
    marginBottom: spacing[5],
  },

  photoPlaceholder: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.gray200,
    borderRadius: borderRadius.lg,
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
    marginBottom: spacing[5],
  },
  photoPlaceholderIcon: { fontSize: 28 },
  photoPlaceholderText: { ...typography.label, color: colors.textSecondary },

  dateText: { ...typography.caption, color: colors.gray400, textAlign: 'center' },
});

export default JournalEntryScreen;

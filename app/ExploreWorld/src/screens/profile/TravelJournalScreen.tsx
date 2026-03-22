import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ImageBackground,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { deleteEntry } from '../../store/slices/journalSlice';
import { journalEntries as mockEntries } from '../../constants/mockData';
import { colors, spacing, typography, borderRadius, shadow } from '../../theme';

const TravelJournalScreen: React.FC = () => {
  const nav     = useNavigation<any>();
  const insets  = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const { entries } = useAppSelector(s => s.journal);

  // Merge Redux entries + mock data for demo, deduplicating by id
  const mergedMap = new Map<string, typeof mockEntries[0]>();
  [...mockEntries, ...entries].forEach(e => mergedMap.set(e.id, e as any));
  const allEntries = Array.from(mergedMap.values()).sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#7c3aed', '#5b21b6']}
        style={[styles.header, { paddingTop: insets.top + spacing[4] }]}
      >
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.headerTitle}>Travel Journal</Text>
            <Text style={styles.headerSub}>{allEntries.length} memories recorded</Text>
          </View>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => nav.navigate('JournalEntry', { mode: 'create' })}
          >
            <Text style={styles.addBtnText}>+ New Entry</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {allEntries.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>📓</Text>
          <Text style={styles.emptyTitle}>Start Your Journal</Text>
          <Text style={styles.emptyText}>Capture your travel memories, photos, and thoughts</Text>
          <TouchableOpacity
            style={styles.emptyBtn}
            onPress={() => nav.navigate('JournalEntry', { mode: 'create' })}
          >
            <Text style={styles.emptyBtnText}>Write First Entry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={allEntries}
          keyExtractor={e => e.id}
          contentContainerStyle={{ padding: spacing[4], gap: spacing[4], paddingBottom: insets.bottom + spacing[8] }}
          renderItem={({ item: entry }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => nav.navigate('JournalEntry', { mode: 'view', entryId: entry.id })}
              activeOpacity={0.9}
            >
              {/* Cover photo */}
              {entry.photos?.[0] ? (
                <ImageBackground
                  source={{ uri: entry.photos[0] }}
                  style={styles.cardCover}
                  resizeMode="cover"
                  imageStyle={{ borderTopLeftRadius: borderRadius.xl, borderTopRightRadius: borderRadius.xl }}
                >
                  <LinearGradient
                    colors={['transparent', 'rgba(0,0,0,0.6)']}
                    style={styles.cardGradient}
                  />
                  <Text style={styles.coverDate}>{entry.date}</Text>
                </ImageBackground>
              ) : (
                <View style={[styles.cardCoverPlaceholder]}>
                  <Text style={styles.coverPlaceholderIcon}>📝</Text>
                  <Text style={styles.coverDate}>{entry.date}</Text>
                </View>
              )}

              <View style={styles.cardBody}>
                <Text style={styles.cardTitle}>{entry.title}</Text>
                <Text style={styles.cardLocation}>📍 {entry.location}</Text>
                <Text style={styles.cardContent} numberOfLines={3}>{entry.content}</Text>

                {entry.mood && (
                  <View style={styles.moodRow}>
                    <Text style={styles.moodLabel}>Mood:</Text>
                    <Text style={styles.moodEmoji}>
                      {entry.mood === 'amazing' ? '🤩'
                        : entry.mood === 'happy' ? '😊'
                        : entry.mood === 'neutral' ? '😐'
                        : entry.mood === 'tired' ? '😴' : '😊'}
                    </Text>
                    <Text style={styles.moodText}>{entry.mood}</Text>
                  </View>
                )}

                {entry.tags && entry.tags.length > 0 && (
                  <View style={styles.tagsRow}>
                    {entry.tags.map(t => (
                      <View key={t} style={styles.tag}>
                        <Text style={styles.tagText}>#{t}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },

  header: {
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[5],
  },
  headerRow:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerTitle: { ...typography.h2, color: colors.white },
  headerSub:   { ...typography.bodySmall, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  addBtn: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  addBtnText: { ...typography.label, color: colors.white },

  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing[8] },
  emptyIcon:  { fontSize: 64, marginBottom: spacing[4] },
  emptyTitle: { ...typography.h3, color: colors.textPrimary },
  emptyText:  { ...typography.body, color: colors.textSecondary, textAlign: 'center', marginTop: spacing[2] },
  emptyBtn: {
    marginTop: spacing[5],
    backgroundColor: '#7c3aed',
    paddingHorizontal: spacing[6],
    paddingVertical: spacing[3],
    borderRadius: borderRadius.full,
  },
  emptyBtnText: { ...typography.button, color: colors.white },

  card: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
    ...shadow.md,
  },
  cardCover: {
    height: 160,
    justifyContent: 'flex-end',
  },
  cardGradient: { height: '60%' },
  cardCoverPlaceholder: {
    height: 100,
    backgroundColor: '#ede9fe',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
  },
  coverPlaceholderIcon: { fontSize: 32 },
  coverDate: { ...typography.caption, color: colors.white, fontWeight: '600', margin: spacing[3] },

  cardBody:     { padding: spacing[4] },
  cardTitle:    { ...typography.h4, color: colors.textPrimary, marginBottom: 4 },
  cardLocation: { ...typography.caption, color: colors.textSecondary, marginBottom: spacing[2] },
  cardContent:  { ...typography.bodySmall, color: colors.textSecondary, lineHeight: 20, marginBottom: spacing[3] },

  moodRow:  { flexDirection: 'row', alignItems: 'center', gap: spacing[2], marginBottom: spacing[2] },
  moodLabel: { ...typography.caption, color: colors.textSecondary },
  moodEmoji: { fontSize: 16 },
  moodText:  { ...typography.caption, color: colors.textSecondary, textTransform: 'capitalize' },

  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2] },
  tag: {
    backgroundColor: '#ede9fe',
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing[2],
    paddingVertical: 3,
  },
  tagText: { ...typography.caption, color: '#7c3aed', fontWeight: '600' },
});

export default TravelJournalScreen;

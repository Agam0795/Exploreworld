import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  addActivity,
  removeActivity,
  reorderActivity,
} from '../../store/slices/itinerarySlice';
import { sampleItinerary } from '../../constants/mockData';
import { generateItinerary } from '../../services/api/claude';
import { colors, spacing, typography, borderRadius, shadow } from '../../theme';

const ACTIVITY_TYPES: Record<string, string> = {
  sightseeing: '🏛️',
  food:        '🍽️',
  transport:   '🚌',
  hotel:       '🏨',
  activity:    '🎭',
  rest:        '😴',
};

const ItineraryScreen: React.FC = () => {
  const insets   = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const { itineraries } = useAppSelector(s => s.itinerary);

  const [activeDayIdx, setActiveDayIdx] = useState(0);
  const [aiGenerating, setAiGenerating]  = useState(false);
  const [aiResult, setAiResult]          = useState('');

  // Use first itinerary from Redux or mockItinerary as fallback
  const itinerary = itineraries[0] ?? sampleItinerary;
  const activeDay = itinerary.days[activeDayIdx];

  const handleAIGenerate = async () => {
    setAiGenerating(true);
    setAiResult('');
    try {
      const result = await generateItinerary(itinerary.destination, itinerary.days.length, 'balanced');
      setAiResult(result);
    } catch {
      Alert.alert('Error', 'Could not generate itinerary. Check your connection.');
    } finally {
      setAiGenerating(false);
    }
  };

  const handleRemove = (activityId: string) => {
    Alert.alert('Remove Activity', 'Remove this from the itinerary?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => dispatch(removeActivity({ itineraryId: itinerary.id, dayId: activeDay.id, activityId })),
      },
    ]);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={[colors.emerald, '#2d6a4f']}
        style={[styles.header, { paddingTop: insets.top + spacing[4] }]}
      >
        <Text style={styles.headerTitle}>{itinerary.tripName}</Text>
        <Text style={styles.headerSub}>
          {itinerary.days.length} days · {itinerary.destination}
        </Text>

        {/* AI auto-schedule button */}
        <TouchableOpacity
          style={styles.aiBtn}
          onPress={handleAIGenerate}
          disabled={aiGenerating}
        >
          <Text style={styles.aiBtnText}>
            {aiGenerating ? '⏳ Generating…' : '✨ AI Auto-Schedule'}
          </Text>
        </TouchableOpacity>
      </LinearGradient>

      {/* Day selector tabs */}
      <View style={styles.dayTabs}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dayTabsContent}>
          {itinerary.days.map((day, i) => (
            <TouchableOpacity
              key={i}
              style={[styles.dayTab, i === activeDayIdx && styles.dayTabActive]}
              onPress={() => setActiveDayIdx(i)}
            >
              <Text style={[styles.dayTabNum, i === activeDayIdx && styles.dayTabNumActive]}>
                Day {i + 1}
              </Text>
              {day.date && (
                <Text style={[styles.dayTabDate, i === activeDayIdx && styles.dayTabDateActive]}>
                  {day.date}
                </Text>
              )}
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: spacing[5], paddingBottom: insets.bottom + spacing[8] }}
        showsVerticalScrollIndicator={false}
      >
        {/* AI result panel */}
        {aiResult.length > 0 && (
          <View style={styles.aiResultCard}>
            <View style={styles.aiResultHeader}>
              <Text style={styles.aiResultTitle}>✨ AI Suggested Itinerary</Text>
              <TouchableOpacity onPress={() => setAiResult('')}>
                <Text style={styles.aiResultClose}>✕</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.aiResultText}>{aiResult}</Text>
          </View>
        )}

        {/* Stats bar */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{activeDay?.activities?.length ?? 0}</Text>
            <Text style={styles.statLabel}>Activities</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>
              ₹{(activeDay?.activities?.reduce((sum, a) => sum + (parseInt((a.cost ?? '0').replace(/[^0-9]/g, ''), 10) || 0), 0) ?? 0).toLocaleString()}
            </Text>
            <Text style={styles.statLabel}>Est. Cost</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{activeDay?.date ?? '—'}</Text>
            <Text style={styles.statLabel}>Date</Text>
          </View>
        </View>

        {/* Activities timeline */}
        {activeDay?.activities?.map((activity, i) => (
          <View key={activity.id ?? i} style={styles.activityRow}>
            {/* Timeline line */}
            <View style={styles.timeline}>
              <View style={styles.timelineDot} />
              {i < (activeDay.activities.length - 1) && <View style={styles.timelineLine} />}
            </View>

            {/* Activity card */}
            <View style={styles.activityCard}>
              <View style={styles.activityHeader}>
                <Text style={styles.activityTime}>{activity.startTime ?? '—'}</Text>
                <Text style={styles.activityIcon}>
                  {ACTIVITY_TYPES[activity.type] ?? '📍'}
                </Text>
              </View>
              <Text style={styles.activityName}>{activity.title}</Text>
              {activity.location && (
                <Text style={styles.activityLocation}>📍 {activity.location}</Text>
              )}
              {activity.notes && (
                <Text style={styles.activityDesc} numberOfLines={2}>{activity.notes}</Text>
              )}
              <View style={styles.activityFooter}>
                {activity.duration && (
                  <Text style={styles.activityMeta}>⏱ {activity.duration}</Text>
                )}
                {!!activity.cost && (
                  <Text style={styles.activityMeta}>
                    {activity.cost === '₹0' || activity.cost === '0' ? '🆓 Free' : activity.cost}
                  </Text>
                )}
                <TouchableOpacity
                  style={styles.removeBtn}
                  onPress={() => handleRemove(activity.id ?? String(i))}
                >
                  <Text style={styles.removeBtnText}>✕</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ))}

        {/* Add placeholder */}
        <TouchableOpacity style={styles.addBtn}>
          <Text style={styles.addBtnText}>+ Add Activity</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },

  header: {
    paddingHorizontal: spacing[5],
    paddingBottom: spacing[5],
  },
  headerTitle: { ...typography.h3, color: colors.white },
  headerSub:   { ...typography.bodySmall, color: 'rgba(255,255,255,0.8)', marginTop: 2, marginBottom: spacing[3] },
  aiBtn: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  aiBtnText: { ...typography.label, color: colors.white },

  dayTabs:        { backgroundColor: colors.white, borderBottomWidth: 1, borderColor: colors.gray100 },
  dayTabsContent: { paddingHorizontal: spacing[4], gap: spacing[2], paddingVertical: spacing[3] },
  dayTab: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    borderRadius: borderRadius.full,
    alignItems: 'center',
    backgroundColor: colors.surface,
    minWidth: 70,
  },
  dayTabActive:    { backgroundColor: colors.emerald },
  dayTabNum:       { ...typography.label, color: colors.textSecondary },
  dayTabNumActive: { color: colors.white },
  dayTabDate:      { ...typography.caption, color: colors.textTertiary ?? colors.gray400 },
  dayTabDateActive: { color: 'rgba(255,255,255,0.8)' },

  statsRow: { flexDirection: 'row', gap: spacing[3], marginBottom: spacing[5] },
  statItem: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: borderRadius.md,
    padding: spacing[3],
    alignItems: 'center',
    ...shadow.sm,
  },
  statValue: { ...typography.h4, color: colors.textPrimary },
  statLabel: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },

  aiResultCard: {
    backgroundColor: '#f0fdf4',
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    marginBottom: spacing[4],
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  aiResultHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing[2] },
  aiResultTitle:  { ...typography.label, color: colors.emerald },
  aiResultClose:  { ...typography.label, color: colors.textSecondary },
  aiResultText:   { ...typography.bodySmall, color: colors.textPrimary, lineHeight: 20 },

  activityRow: { flexDirection: 'row', marginBottom: spacing[4] },
  timeline: { width: 24, alignItems: 'center', marginRight: spacing[3] },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.emerald,
    borderWidth: 2,
    borderColor: colors.white,
    zIndex: 1,
  },
  timelineLine: {
    position: 'absolute',
    top: 12,
    bottom: -spacing[4],
    width: 2,
    backgroundColor: colors.gray200,
  },

  activityCard: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    ...shadow.sm,
  },
  activityHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing[1] },
  activityTime:   { ...typography.caption, color: colors.textSecondary },
  activityIcon:   { fontSize: 16 },
  activityName:   { ...typography.label, color: colors.textPrimary, marginBottom: 4 },
  activityLocation: { ...typography.caption, color: colors.textSecondary, marginBottom: 4 },
  activityDesc:     { ...typography.bodySmall, color: colors.textSecondary, marginBottom: spacing[3] },
  activityFooter: { flexDirection: 'row', gap: spacing[3], alignItems: 'center' },
  activityMeta:   { ...typography.caption, color: colors.textSecondary },
  removeBtn: {
    marginLeft: 'auto',
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#fee2e2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeBtnText: { fontSize: 12, color: '#ef4444' },

  addBtn: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.gray200,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing[4],
    alignItems: 'center',
    marginTop: spacing[2],
  },
  addBtnText: { ...typography.label, color: colors.textSecondary },
});

export default ItineraryScreen;

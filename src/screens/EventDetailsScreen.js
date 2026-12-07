import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import StatusBadge from '../components/StatusBadge';
import { COLORS } from '../constants/eventConstants';
import {
  deleteEvent,
  extractApiErrorMessage,
  getEventById,
} from '../services/eventService';
import { formatDateDisplay } from '../utils/dateUtils';

export default function EventDetailsScreen({ route, navigation }) {
  const insets = useSafeAreaInsets();
  const { eventId, initialEvent } = route.params || {};
  const [event, setEvent] = useState(initialEvent || null);
  const [isLoading, setIsLoading] = useState(!initialEvent);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (initialEvent) {
      setEvent(initialEvent);
    }
  }, [initialEvent]);

  const resolvedId = eventId ?? event?.eventId;

  const loadDetails = useCallback(async () => {
    if (resolvedId == null) {
      setErrorMessage('Missing event ID.');
      setIsLoading(false);
      return;
    }

    setErrorMessage('');
    try {
      const freshEvent = await getEventById(resolvedId);
      if (freshEvent) {
        setEvent(freshEvent);
      }
    } catch (error) {
      setErrorMessage(
        extractApiErrorMessage(error, 'Failed to fetch event details.')
      );
    } finally {
      setIsLoading(false);
    }
  }, [resolvedId]);

  useFocusEffect(
    useCallback(() => {
      loadDetails();
    }, [loadDetails])
  );

  const handleEdit = () => {
    if (!event) {
      return;
    }
    navigation.navigate('EditEvent', { event });
  };

  const performDelete = async () => {
    if (resolvedId == null) {
      return;
    }
    setIsDeleting(true);
    try {
      await deleteEvent(resolvedId);
      Alert.alert('Success', 'Event deleted successfully.', [
        {
          text: 'OK',
          onPress: () => navigation.navigate('EventsList'),
        },
      ]);
    } catch (error) {
      Alert.alert(
        'Error',
        extractApiErrorMessage(error, 'Failed to delete the event.')
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeletePress = () => {
    if (!event || isDeleting) {
      return;
    }

    Alert.alert(
      'Delete Event',
      `Are you sure you want to delete "${event.eventName}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: performDelete,
        },
      ]
    );
  };

  if (isLoading && !event) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.primaryLight} />
        <Text style={styles.loadingText}>Loading event details...</Text>
      </View>
    );
  }

  if (!event) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorTitle}>Event unavailable</Text>
        <Text style={styles.errorSubtitle}>
          {errorMessage || 'Could not find this event.'}
        </Text>
        <Pressable onPress={loadDetails} style={styles.retryButton}>
          <Text style={styles.retryText}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
      >
        {errorMessage ? (
          <View style={styles.warningBanner}>
            <Text style={styles.warningText}>{errorMessage}</Text>
            <Pressable onPress={loadDetails}>
              <Text style={styles.warningRetry}>Refresh</Text>
            </Pressable>
          </View>
        ) : null}

        <View style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <Text style={styles.eventIdLabel}>EVENT #{event.eventId}</Text>
            <StatusBadge status={event.status} />
          </View>
          <Text style={styles.eventTitle}>{event.eventName}</Text>
        </View>

        <View style={styles.detailsCard}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Location</Text>
            <Text style={styles.detailValue}>{event.location}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Event Date</Text>
            <Text style={styles.detailValue}>
              {formatDateDisplay(event.eventDate)} ({event.eventDate})
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Status</Text>
            <Text style={styles.detailValue}>{event.status}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.descriptionBlock}>
            <Text style={styles.detailLabel}>Description</Text>
            <Text style={styles.descriptionText}>{event.description}</Text>
          </View>
        </View>
      </ScrollView>

      <View
        style={[
          styles.bottomActions,
          { paddingBottom: Math.max(insets.bottom, 16) },
        ]}
      >
        <Pressable
          onPress={handleEdit}
          disabled={isDeleting}
          style={({ pressed }) => [
            styles.actionButton,
            styles.editButton,
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Edit Event"
        >
          <Text style={styles.editButtonText}>Edit Event</Text>
        </Pressable>

        <Pressable
          onPress={handleDeletePress}
          disabled={isDeleting}
          style={({ pressed }) => [
            styles.actionButton,
            styles.deleteButton,
            isDeleting && styles.disabled,
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Delete Event"
        >
          {isDeleting ? (
            <ActivityIndicator color={COLORS.white} size="small" />
          ) : (
            <Text style={styles.deleteButtonText}>Delete Event</Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: COLORS.background,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 14,
    color: COLORS.textMuted,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 6,
  },
  errorSubtitle: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  retryText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.white,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 28,
  },
  warningBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.dangerSoft,
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 14,
  },
  warningText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.danger,
  },
  warningRetry: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  heroCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 14,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  eventIdLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
    color: COLORS.textMuted,
  },
  eventTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text,
    lineHeight: 29,
  },
  detailsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  detailRow: {
    paddingVertical: 10,
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    color: COLORS.textMuted,
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 2,
  },
  descriptionBlock: {
    paddingTop: 10,
  },
  descriptionText: {
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  bottomActions: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  actionButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editButton: {
    backgroundColor: COLORS.primaryLight,
  },
  editButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.white,
  },
  deleteButton: {
    backgroundColor: COLORS.danger,
  },
  deleteButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.white,
  },
  disabled: {
    opacity: 0.7,
  },
  pressed: {
    opacity: 0.85,
  },
});

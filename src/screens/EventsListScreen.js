import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ApiSettingsModal from '../components/ApiSettingsModal';
import EventCard from '../components/EventCard';
import { getApiConfig, subscribeApiConfig } from '../config/apiConfig';
import { COLORS, STATUS_FILTER_OPTIONS } from '../constants/eventConstants';
import { extractApiErrorMessage, getAllEvents } from '../services/eventService';

export default function EventsListScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [apiConfig, setApiConfig] = useState(getApiConfig);
  const [settingsVisible, setSettingsVisible] = useState(false);

  useEffect(() => {
    return subscribeApiConfig(setApiConfig);
  }, []);

  const fetchEvents = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setIsLoading(true);
    }
    setErrorMessage('');
    try {
      const data = await getAllEvents();
      setEvents(data);
    } catch (error) {
      setErrorMessage(
        extractApiErrorMessage(error, 'Failed to load events from the server.')
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchEvents({ silent: events.length > 0 });
    }, [fetchEvents, events.length])
  );

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchEvents({ silent: true });
  };

  const filteredEvents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return events.filter((item) => {
      const matchesStatus =
        statusFilter === 'All' || item.status === statusFilter;
      if (!matchesStatus) {
        return false;
      }
      if (!query) {
        return true;
      }
      return (
        item.eventName.toLowerCase().includes(query) ||
        item.location.toLowerCase().includes(query)
      );
    });
  }, [events, searchQuery, statusFilter]);

  const handleOpenDetails = (event) => {
    navigation.navigate('EventDetails', {
      eventId: event.eventId,
      initialEvent: event,
    });
  };

  const handleOpenAdd = () => {
    navigation.navigate('AddEvent');
  };

  const renderEmptyState = () => {
    if (isLoading) {
      return null;
    }

    if (errorMessage && events.length === 0) {
      return (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>Unable to load events</Text>
          <Text style={styles.emptySubtitle}>{errorMessage}</Text>
          <Pressable
            onPress={() => fetchEvents()}
            style={({ pressed }) => [
              styles.retryButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.retryButtonText}>Try Again</Text>
          </Pressable>
        </View>
      );
    }

    const hasFilters = searchQuery.trim().length > 0 || statusFilter !== 'All';
    return (
      <View style={styles.emptyBox}>
        <Text style={styles.emptyTitle}>
          {hasFilters ? 'No matching events' : 'No events yet'}
        </Text>
        <Text style={styles.emptySubtitle}>
          {hasFilters
            ? 'Try clearing your search or changing the status filter.'
            : 'Tap "Add Event" below to create your first event.'}
        </Text>
        {hasFilters ? (
          <Pressable
            onPress={() => {
              setSearchQuery('');
              setStatusFilter('All');
            }}
            style={({ pressed }) => [
              styles.retryButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.retryButtonText}>Clear Filters</Text>
          </Pressable>
        ) : null}
      </View>
    );
  };

  return (
    <View style={styles.screen}>
      {/* Top Toolbar */}
      <View style={styles.toolbar}>
        <View style={styles.summaryRow}>
          <View>
            <Text style={styles.summaryTitle}>All Events</Text>
            <Text style={styles.summaryCount}>
              Showing {filteredEvents.length} of {events.length}
            </Text>
          </View>

          <Pressable
            onPress={() => setSettingsVisible(true)}
            style={({ pressed }) => [
              styles.modePill,
              apiConfig.useMockData ? styles.modeDemo : styles.modeLive,
              pressed && styles.pressed,
            ]}
          >
            <View
              style={[
                styles.modeDot,
                {
                  backgroundColor: apiConfig.useMockData
                    ? COLORS.warning
                    : COLORS.success,
                },
              ]}
            />
            <Text
              style={[
                styles.modeText,
                {
                  color: apiConfig.useMockData
                    ? COLORS.warning
                    : COLORS.success,
                },
              ]}
            >
              {apiConfig.useMockData ? 'Demo Data' : 'Live API'}
            </Text>
          </Pressable>
        </View>

        {/* Search Input */}
        <TextInput
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search by event name or location..."
          placeholderTextColor={COLORS.textMuted}
          clearButtonMode="while-editing"
        />

        {/* Status Filter Chips */}
        <View style={styles.filterRow}>
          {STATUS_FILTER_OPTIONS.map((option) => {
            const active = statusFilter === option;
            return (
              <Pressable
                key={option}
                onPress={() => setStatusFilter(option)}
                style={({ pressed }) => [
                  styles.filterChip,
                  active && styles.filterChipActive,
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    active && styles.filterChipTextActive,
                  ]}
                >
                  {option}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {errorMessage && events.length > 0 ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText} numberOfLines={2}>
            {errorMessage}
          </Text>
          <Pressable onPress={() => fetchEvents({ silent: true })}>
            <Text style={styles.errorRetryLink}>Retry</Text>
          </Pressable>
        </View>
      ) : null}

      {isLoading && events.length === 0 ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={COLORS.primaryLight} />
          <Text style={styles.loaderText}>Loading events...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredEvents}
          keyExtractor={(item, index) =>
            item.eventId != null ? String(item.eventId) : `event-${index}`
          }
          renderItem={({ item }) => (
            <EventCard event={item} onPress={handleOpenDetails} />
          )}
          contentContainerStyle={[
            styles.listContent,
            filteredEvents.length === 0 && styles.listEmptyContent,
          ]}
          ListEmptyComponent={renderEmptyState}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              colors={[COLORS.primaryLight]}
              tintColor={COLORS.primaryLight}
            />
          }
        />
      )}

      {/* Docked Add Event Button */}
      <View
        style={[
          styles.bottomBar,
          { paddingBottom: Math.max(insets.bottom, 14) },
        ]}
      >
        <Pressable
          onPress={handleOpenAdd}
          style={({ pressed }) => [
            styles.addButton,
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Add Event"
        >
          <Text style={styles.addButtonText}>+ Add Event</Text>
        </Pressable>
      </View>

      <ApiSettingsModal
        visible={settingsVisible}
        onClose={() => setSettingsVisible(false)}
        onSaved={() => fetchEvents()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  toolbar: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  summaryCount: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  modePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  modeDemo: {
    backgroundColor: COLORS.warningSoft,
    borderColor: '#FDE68A',
  },
  modeLive: {
    backgroundColor: COLORS.successSoft,
    borderColor: '#A7F3D0',
  },
  modeDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  modeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  searchInput: {
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 10,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterChip: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: 'center',
  },
  filterChipActive: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primaryLight,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  filterChipTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    backgroundColor: COLORS.dangerSoft,
    borderBottomWidth: 1,
    borderBottomColor: '#FECACA',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  errorBannerText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.danger,
  },
  errorRetryLink: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  loaderContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  loaderText: {
    fontSize: 14,
    color: COLORS.textMuted,
  },
  listContent: {
    padding: 16,
    paddingBottom: 24,
  },
  listEmptyContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  emptyBox: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
  retryButton: {
    marginTop: 14,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  retryButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.white,
  },
  bottomBar: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  addButton: {
    minHeight: 50,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.white,
  },
  pressed: {
    opacity: 0.82,
  },
});

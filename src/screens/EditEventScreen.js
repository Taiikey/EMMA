import React, { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import EventForm from '../components/EventForm';
import { COLORS } from '../constants/eventConstants';
import { extractApiErrorMessage, updateEvent } from '../services/eventService';

export default function EditEventScreen({ route, navigation }) {
  const { event } = route.params || {};
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!event || event.eventId == null) {
    return (
      <View style={styles.fallback}>
        <Text style={styles.fallbackText}>
          No event was selected for editing.
        </Text>
      </View>
    );
  }

  const handleUpdate = async (cleanedValues) => {
    setIsSubmitting(true);
    try {
      const updated = await updateEvent(event.eventId, cleanedValues);
      Alert.alert('Success', 'Event updated successfully.', [
        {
          text: 'OK',
          onPress: () =>
            navigation.navigate('EventDetails', {
              eventId: updated.eventId ?? event.eventId,
              initialEvent: updated,
            }),
        },
      ]);
    } catch (error) {
      Alert.alert(
        'Error',
        extractApiErrorMessage(error, 'Failed to update the event.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <EventForm
      initialValues={{
        eventName: event.eventName,
        description: event.description,
        location: event.location,
        eventDate: event.eventDate,
        status: event.status,
      }}
      submitLabel="Update"
      onSubmit={handleUpdate}
      onCancel={() => navigation.goBack()}
      isSubmitting={isSubmitting}
    />
  );
}

const styles = StyleSheet.create({
  fallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: COLORS.background,
  },
  fallbackText: {
    fontSize: 15,
    color: COLORS.textSecondary,
  },
});

import React, { useState } from 'react';
import { Alert } from 'react-native';
import EventForm from '../components/EventForm';
import { createEvent, extractApiErrorMessage } from '../services/eventService';

export default function AddEventScreen({ navigation }) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSave = async (cleanedValues) => {
    setIsSubmitting(true);
    try {
      await createEvent(cleanedValues);
      Alert.alert('Success', 'Event added successfully.', [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error) {
      Alert.alert(
        'Error',
        extractApiErrorMessage(error, 'Failed to create the event.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <EventForm
      submitLabel="Save"
      onSubmit={handleSave}
      onCancel={() => navigation.goBack()}
      isSubmitting={isSubmitting}
    />
  );
}

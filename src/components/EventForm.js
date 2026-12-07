import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  COLORS,
  EVENT_STATUSES,
  FIELD_LIMITS,
  STATUS_META,
} from '../constants/eventConstants';
import { getTodayDateString } from '../utils/dateUtils';
import { validateEventForm } from '../utils/validation';

const DEFAULT_VALUES = {
  eventName: '',
  description: '',
  location: '',
  eventDate: '',
  status: 'Upcoming',
};

export default function EventForm({
  initialValues = DEFAULT_VALUES,
  submitLabel = 'Save',
  onSubmit,
  onCancel,
  isSubmitting = false,
}) {
  const [formValues, setFormValues] = useState({
    ...DEFAULT_VALUES,
    ...initialValues,
  });
  const [errors, setErrors] = useState({});
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);

  useEffect(() => {
    setFormValues({
      ...DEFAULT_VALUES,
      ...initialValues,
    });
    setErrors({});
    setHasAttemptedSubmit(false);
  }, [
    initialValues.eventName,
    initialValues.description,
    initialValues.location,
    initialValues.eventDate,
    initialValues.status,
  ]);

  const handleFieldChange = (field, value) => {
    const nextValues = {
      ...formValues,
      [field]: value,
    };
    setFormValues(nextValues);

    if (hasAttemptedSubmit || errors[field]) {
      const validation = validateEventForm(nextValues);
      setErrors((prev) => ({
        ...prev,
        [field]: validation.errors[field],
      }));
    }
  };

  const handlePressSubmit = () => {
    setHasAttemptedSubmit(true);
    const validation = validateEventForm(formValues);
    setErrors(validation.errors);
    if (!validation.isValid) {
      return;
    }
    onSubmit(validation.cleaned);
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          {/* Event Name */}
          <View style={styles.fieldGroup}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>
                Event Name <Text style={styles.required}>*</Text>
              </Text>
              <Text style={styles.counter}>
                {formValues.eventName.length}/{FIELD_LIMITS.eventName}
              </Text>
            </View>
            <TextInput
              style={[styles.input, errors.eventName && styles.inputError]}
              value={formValues.eventName}
              onChangeText={(text) => handleFieldChange('eventName', text)}
              placeholder="e.g. University Graduation"
              placeholderTextColor={COLORS.textMuted}
              maxLength={FIELD_LIMITS.eventName}
              editable={!isSubmitting}
              returnKeyType="next"
            />
            {errors.eventName ? (
              <Text style={styles.errorText}>{errors.eventName}</Text>
            ) : null}
          </View>

          {/* Location */}
          <View style={styles.fieldGroup}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>
                Location <Text style={styles.required}>*</Text>
              </Text>
              <Text style={styles.counter}>
                {formValues.location.length}/{FIELD_LIMITS.location}
              </Text>
            </View>
            <TextInput
              style={[styles.input, errors.location && styles.inputError]}
              value={formValues.location}
              onChangeText={(text) => handleFieldChange('location', text)}
              placeholder="e.g. Amman"
              placeholderTextColor={COLORS.textMuted}
              maxLength={FIELD_LIMITS.location}
              editable={!isSubmitting}
              returnKeyType="next"
            />
            {errors.location ? (
              <Text style={styles.errorText}>{errors.location}</Text>
            ) : null}
          </View>

          {/* Event Date */}
          <View style={styles.fieldGroup}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>
                Event Date <Text style={styles.required}>*</Text>
              </Text>
              <Pressable
                onPress={() => handleFieldChange('eventDate', getTodayDateString())}
                disabled={isSubmitting}
                style={({ pressed }) => [
                  styles.todayChip,
                  pressed && styles.chipPressed,
                ]}
              >
                <Text style={styles.todayChipText}>Use Today</Text>
              </Pressable>
            </View>
            <TextInput
              style={[styles.input, errors.eventDate && styles.inputError]}
              value={formValues.eventDate}
              onChangeText={(text) => handleFieldChange('eventDate', text)}
              placeholder="YYYY-MM-DD (e.g. 2026-06-20)"
              placeholderTextColor={COLORS.textMuted}
              maxLength={10}
              keyboardType="numbers-and-punctuation"
              autoCapitalize="none"
              editable={!isSubmitting}
            />
            <Text style={styles.helperText}>Format: YYYY-MM-DD</Text>
            {errors.eventDate ? (
              <Text style={styles.errorText}>{errors.eventDate}</Text>
            ) : null}
          </View>

          {/* Status Selector */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>
              Status <Text style={styles.required}>*</Text>
            </Text>
            <View style={styles.statusRow}>
              {EVENT_STATUSES.map((statusOption) => {
                const isSelected = formValues.status === statusOption;
                const meta = STATUS_META[statusOption];
                return (
                  <Pressable
                    key={statusOption}
                    onPress={() => handleFieldChange('status', statusOption)}
                    disabled={isSubmitting}
                    style={({ pressed }) => [
                      styles.statusOption,
                      isSelected && {
                        backgroundColor: meta.backgroundColor,
                        borderColor: meta.dotColor,
                      },
                      pressed && styles.chipPressed,
                    ]}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: isSelected }}
                  >
                    <View
                      style={[
                        styles.statusDot,
                        {
                          backgroundColor: isSelected
                            ? meta.dotColor
                            : COLORS.borderStrong,
                        },
                      ]}
                    />
                    <Text
                      style={[
                        styles.statusOptionText,
                        isSelected && {
                          color: meta.textColor,
                          fontWeight: '700',
                        },
                      ]}
                    >
                      {statusOption}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            {errors.status ? (
              <Text style={styles.errorText}>{errors.status}</Text>
            ) : null}
          </View>

          {/* Description */}
          <View style={styles.fieldGroupLast}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>
                Description <Text style={styles.required}>*</Text>
              </Text>
              <Text style={styles.counter}>
                {formValues.description.length}/{FIELD_LIMITS.description}
              </Text>
            </View>
            <TextInput
              style={[
                styles.input,
                styles.textArea,
                errors.description && styles.inputError,
              ]}
              value={formValues.description}
              onChangeText={(text) => handleFieldChange('description', text)}
              placeholder="Write a brief description of the event..."
              placeholderTextColor={COLORS.textMuted}
              maxLength={FIELD_LIMITS.description}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              editable={!isSubmitting}
            />
            {errors.description ? (
              <Text style={styles.errorText}>{errors.description}</Text>
            ) : null}
          </View>
        </View>

        {/* Actions */}
        <View style={styles.actionsRow}>
          <Pressable
            onPress={onCancel}
            disabled={isSubmitting}
            style={({ pressed }) => [
              styles.button,
              styles.cancelButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </Pressable>

          <Pressable
            onPress={handlePressSubmit}
            disabled={isSubmitting}
            style={({ pressed }) => [
              styles.button,
              styles.submitButton,
              isSubmitting && styles.buttonDisabled,
              pressed && styles.buttonPressed,
            ]}
          >
            {isSubmitting ? (
              <ActivityIndicator color={COLORS.white} size="small" />
            ) : (
              <Text style={styles.submitButtonText}>{submitLabel}</Text>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  fieldGroup: {
    marginBottom: 18,
  },
  fieldGroupLast: {
    marginBottom: 4,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 6,
  },
  required: {
    color: COLORS.danger,
  },
  counter: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginBottom: 6,
  },
  input: {
    backgroundColor: COLORS.surfaceMuted,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    color: COLORS.text,
  },
  inputError: {
    borderColor: COLORS.danger,
    backgroundColor: '#FFFBFB',
  },
  textArea: {
    minHeight: 108,
    paddingTop: 12,
  },
  helperText: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 5,
  },
  errorText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.danger,
    marginTop: 5,
  },
  todayChip: {
    backgroundColor: COLORS.primarySoft,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: 6,
  },
  todayChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryLight,
  },
  chipPressed: {
    opacity: 0.75,
  },
  statusRow: {
    flexDirection: 'row',
    gap: 8,
  },
  statusOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    paddingHorizontal: 8,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceMuted,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusOptionText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  button: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  cancelButton: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  submitButton: {
    backgroundColor: COLORS.primaryLight,
  },
  submitButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.white,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonPressed: {
    opacity: 0.85,
  },
});

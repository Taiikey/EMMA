import { EVENT_STATUSES, FIELD_LIMITS } from '../constants/eventConstants';
import { isValidDateString } from './dateUtils';

/**
 * Validates Add/Edit Event form inputs against Oracle & API constraints.
 * Returns { isValid, errors, cleaned }.
 */
export function validateEventForm(values) {
  const eventName = (values.eventName ?? '').trim();
  const description = (values.description ?? '').trim();
  const location = (values.location ?? '').trim();
  const eventDate = (values.eventDate ?? '').trim();
  const status = (values.status ?? '').trim();

  const errors = {};

  if (!eventName) {
    errors.eventName = 'Event name is required.';
  } else if (eventName.length > FIELD_LIMITS.eventName) {
    errors.eventName = `Event name cannot exceed ${FIELD_LIMITS.eventName} characters.`;
  }

  if (!description) {
    errors.description = 'Description is required.';
  } else if (description.length > FIELD_LIMITS.description) {
    errors.description = `Description cannot exceed ${FIELD_LIMITS.description} characters.`;
  }

  if (!location) {
    errors.location = 'Location is required.';
  } else if (location.length > FIELD_LIMITS.location) {
    errors.location = `Location cannot exceed ${FIELD_LIMITS.location} characters.`;
  }

  if (!eventDate) {
    errors.eventDate = 'Event date is required.';
  } else if (!isValidDateString(eventDate)) {
    errors.eventDate = 'Enter a valid date in YYYY-MM-DD format (e.g. 2026-06-20).';
  }

  if (!EVENT_STATUSES.includes(status)) {
    errors.status = `Status must be one of: ${EVENT_STATUSES.join(', ')}.`;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    cleaned: {
      eventName,
      description,
      location,
      eventDate,
      status,
    },
  };
}

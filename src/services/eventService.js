import axios from 'axios';
import apiClient from './apiClient';
import { EVENT_STATUSES } from '../constants/eventConstants';
import { formatDateInput, toApiIsoDate } from '../utils/dateUtils';

/**
 * Normalizes event objects whether the backend returns camelCase, PascalCase, or Oracle UPPER_SNAKE_CASE.
 */
export function normalizeEvent(raw) {
  if (!raw || typeof raw !== 'object') {
    return null;
  }

  const rawId = raw.eventId ?? raw.EventId ?? raw.EVENT_ID ?? raw.id;
  const rawName = raw.eventName ?? raw.EventName ?? raw.EVENT_NAME;
  const rawDescription = raw.description ?? raw.Description ?? raw.DESCRIPTION;
  const rawLocation = raw.location ?? raw.Location ?? raw.LOCATION;
  const rawDate = raw.eventDate ?? raw.EventDate ?? raw.EVENT_DATE;

  if (
    rawName == null &&
    rawDescription == null &&
    rawLocation == null &&
    rawDate == null
  ) {
    return null;
  }

  const rawStatus = String(raw.status ?? raw.Status ?? raw.STATUS ?? 'Upcoming').trim();
  const matchedStatus =
    EVENT_STATUSES.find((item) => item.toLowerCase() === rawStatus.toLowerCase()) || 'Upcoming';

  return {
    eventId: rawId != null ? Number(rawId) : null,
    eventName: String(rawName ?? '').trim(),
    description: String(rawDescription ?? '').trim(),
    location: String(rawLocation ?? '').trim(),
    eventDate: formatDateInput(rawDate ?? ''),
    status: matchedStatus,
  };
}

function toApiPayload(eventData, eventId) {
  const payload = {
    eventName: eventData.eventName.trim(),
    description: eventData.description.trim(),
    location: eventData.location.trim(),
    eventDate: toApiIsoDate(eventData.eventDate),
    status: eventData.status,
  };

  if (eventId != null) {
    payload.eventId = Number(eventId);
  }

  return payload;
}

/**
 * Extracts a clear user-facing error message from Axios or ASP.NET Core ProblemDetails responses.
 */
export function extractApiErrorMessage(error, fallbackMessage = 'Request failed. Please try again.') {
  if (axios.isAxiosError(error)) {
    if (error.response) {
      const data = error.response.data;
      if (typeof data === 'string' && data.trim()) {
        return data.trim();
      }
      if (data?.message) {
        return String(data.message);
      }
      if (data?.title) {
        return String(data.title);
      }
      if (data?.errors && typeof data.errors === 'object') {
        const firstKey = Object.keys(data.errors)[0];
        const firstErr = firstKey ? data.errors[firstKey] : null;
        if (Array.isArray(firstErr) && firstErr.length > 0) {
          return String(firstErr[0]);
        }
      }
      return `Server returned error (${error.response.status}).`;
    }

    if (error.code === 'ECONNABORTED') {
      return 'Request timed out. Check that EventManagerAPI is running and reachable.';
    }

    if (error.request) {
      return 'Cannot reach EventManagerAPI. Verify the API Base URL (use HTTP or a trusted cert on mobile, and avoid phone localhost unless using adb reverse).';
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallbackMessage;
}

export async function getAllEvents() {
  const response = await apiClient.get('/api/Events');
  const rows = Array.isArray(response.data)
    ? response.data
    : Array.isArray(response.data?.data)
      ? response.data.data
      : [];
  return rows.map(normalizeEvent).filter(Boolean);
}

export async function getEventById(eventId) {
  const response = await apiClient.get(`/api/Events/${eventId}`);
  return normalizeEvent(response.data);
}

export async function createEvent(eventData) {
  const payload = toApiPayload(eventData);
  const response = await apiClient.post('/api/Events', payload);
  const parsed = normalizeEvent(response.data);
  if (parsed) {
    return parsed;
  }
  const returnedId =
    response.data?.eventId ?? response.data?.EventId ?? response.data?.EVENT_ID ?? null;
  return normalizeEvent({ ...payload, eventId: returnedId });
}

export async function updateEvent(eventId, eventData) {
  const payload = toApiPayload(eventData, eventId);
  const response = await apiClient.put(`/api/Events/${eventId}`, payload);
  return normalizeEvent(response.data) || normalizeEvent(payload);
}

export async function deleteEvent(eventId) {
  const response = await apiClient.delete(`/api/Events/${eventId}`);
  return response.data;
}

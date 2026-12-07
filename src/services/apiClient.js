import axios from 'axios';
import { getApiConfig } from '../config/apiConfig';
import { INITIAL_MOCK_EVENTS } from '../data/mockEvents';

let mockEventsStore = INITIAL_MOCK_EVENTS.map((item) => ({ ...item }));
let nextMockId = mockEventsStore.reduce((max, item) => Math.max(max, item.eventId), 0) + 1;

export function resetMockEventsStore() {
  mockEventsStore = INITIAL_MOCK_EVENTS.map((item) => ({ ...item }));
  nextMockId = mockEventsStore.reduce((max, item) => Math.max(max, item.eventId), 0) + 1;
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseBody(data) {
  if (!data) {
    return {};
  }
  if (typeof data === 'string') {
    try {
      return JSON.parse(data);
    } catch {
      return {};
    }
  }
  return data;
}

function buildAxiosResponse(config, status, data) {
  return {
    data,
    status,
    statusText: status === 201 ? 'Created' : 'OK',
    headers: { 'content-type': 'application/json' },
    config,
    request: {},
  };
}

function buildAxiosError(config, status, message) {
  const response = {
    data: { message },
    status,
    statusText: status === 404 ? 'Not Found' : 'Bad Request',
    headers: { 'content-type': 'application/json' },
    config,
  };
  return new axios.AxiosError(message, axios.AxiosError.ERR_BAD_REQUEST, config, {}, response);
}

/**
 * In-memory Axios adapter simulating ASP.NET Core /api/Events endpoints during offline/parallel development.
 */
async function mockEventsAdapter(config) {
  await delay(150);

  const method = (config.method || 'get').toLowerCase();
  const rawUrl = (config.url || '').split('?')[0];
  const normalizedPath = rawUrl.replace(/^https?:\/\/[^/]+/, '');

  if (/^\/api\/events$/i.test(normalizedPath) && method === 'get') {
    const sorted = [...mockEventsStore]
      .sort((a, b) => a.eventId - b.eventId)
      .map((item) => ({
        ...item,
        eventDate: item.eventDate.includes('T')
          ? item.eventDate
          : `${item.eventDate}T00:00:00`,
      }));
    return buildAxiosResponse(config, 200, sorted);
  }

  if (/^\/api\/events$/i.test(normalizedPath) && method === 'post') {
    const body = parseBody(config.data);
    const created = {
      eventId: nextMockId++,
      eventName: body.eventName ?? '',
      description: body.description ?? '',
      location: body.location ?? '',
      eventDate: body.eventDate ?? '',
      status: body.status ?? 'Upcoming',
    };
    mockEventsStore = [created, ...mockEventsStore];
    return buildAxiosResponse(config, 201, { ...created });
  }

  const itemMatch = normalizedPath.match(/^\/api\/events\/(\d+)$/i);
  if (itemMatch) {
    const eventId = Number(itemMatch[1]);
    const index = mockEventsStore.findIndex((item) => item.eventId === eventId);

    if (index === -1) {
      throw buildAxiosError(config, 404, `Event with ID ${eventId} was not found.`);
    }

    if (method === 'get') {
      const item = mockEventsStore[index];
      return buildAxiosResponse(config, 200, {
        ...item,
        eventDate: item.eventDate.includes('T')
          ? item.eventDate
          : `${item.eventDate}T00:00:00`,
      });
    }

    if (method === 'put') {
      const body = parseBody(config.data);
      const updated = {
        ...mockEventsStore[index],
        eventId,
        eventName: body.eventName ?? mockEventsStore[index].eventName,
        description: body.description ?? mockEventsStore[index].description,
        location: body.location ?? mockEventsStore[index].location,
        eventDate: body.eventDate ?? mockEventsStore[index].eventDate,
        status: body.status ?? mockEventsStore[index].status,
      };
      mockEventsStore[index] = updated;
      return buildAxiosResponse(config, 200, { ...updated });
    }

    if (method === 'delete') {
      const [removed] = mockEventsStore.splice(index, 1);
      return buildAxiosResponse(config, 200, { message: 'Event deleted successfully.', eventId: removed.eventId });
    }
  }

  throw buildAxiosError(config, 404, `Unsupported mock endpoint: ${method.toUpperCase()} ${normalizedPath}`);
}

const defaultHttpAdapter = axios.getAdapter(axios.defaults.adapter);

const apiClient = axios.create({
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const { baseUrl, useMockData } = getApiConfig();
  config.baseURL = baseUrl;
  config.adapter = useMockData ? mockEventsAdapter : defaultHttpAdapter;
  return config;
});

export default apiClient;

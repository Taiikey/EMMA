/**
 * API configuration for connecting the React Native frontend to EventManagerAPI (.NET 8 + Oracle 21c XE).
 *
 * - Set `useMockData` to `false` once EventManagerAPI is running and reachable (or toggle in-app via API Settings).
 * - Swagger currently runs locally on https://localhost:7106, but physical Android devices:
 *   1) Treat `localhost` as the phone itself unless `adb reverse` is active.
 *   2) Do not trust ASP.NET Core's self-signed dev certificate over HTTPS by default.
 *   Use the HTTP development profile (or a trusted HTTPS certificate) on one of:
 *   - Android Emulator: `http://10.0.2.2:<HTTP_PORT>`
 *   - Physical device over USB (`adb reverse tcp:<HTTP_PORT> tcp:<HTTP_PORT>`): `http://127.0.0.1:<HTTP_PORT>`
 *   - Physical device over LAN / Wi-Fi: `http://<PC_LAN_IP>:<HTTP_PORT>`
 */
export const DEFAULT_API_BASE_URL = 'http://10.0.2.2:5000';
export const DEFAULT_USE_MOCK_DATA = true;

let currentConfig = {
  baseUrl: DEFAULT_API_BASE_URL,
  useMockData: DEFAULT_USE_MOCK_DATA,
};

const listeners = new Set();

export function getApiConfig() {
  return { ...currentConfig };
}

export function updateApiConfig(partialConfig) {
  const nextBaseUrl =
    typeof partialConfig.baseUrl === 'string'
      ? partialConfig.baseUrl.trim().replace(/\/+$/, '')
      : currentConfig.baseUrl;

  currentConfig = {
    baseUrl: nextBaseUrl || DEFAULT_API_BASE_URL,
    useMockData:
      typeof partialConfig.useMockData === 'boolean'
        ? partialConfig.useMockData
        : currentConfig.useMockData,
  };

  listeners.forEach((listener) => listener(getApiConfig()));
  return getApiConfig();
}

export function subscribeApiConfig(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

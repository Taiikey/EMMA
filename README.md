# EventManagerApp — React Native Frontend

React Native (Expo) mobile frontend for the **Event Manager Mobile Application**, implementing the deliverables for **Team Members 4 & 5** and aligned with the **EventManagerAPI** (.NET 8 + Oracle 21c XE) handover guide.

## Screens & Team Deliverables

1. **Events List (`src/screens/EventsListScreen.js`)** — *Person 4*
   - Displays all events using `FlatList` (`eventName`, `location`, `eventDate`, `status`).
   - Search by event name/location and filter by status (`All`, `Upcoming`, `Completed`, `Cancelled`).
   - Pull-to-refresh, API mode switcher (`Demo Data` / `Live API`), and **Add Event** button.
2. **Add New Event (`src/screens/AddEventScreen.js`)** — *Person 5*
   - Form using `TextInput` for `eventName`, `location`, `eventDate` (`YYYY-MM-DD`), `description`, and status selector (`Upcoming`, `Completed`, `Cancelled`).
   - Required-field validation, **Save** / **Cancel** buttons, `POST /api/Events` via Axios, and success/error alerts.
3. **Event Details (`src/screens/EventDetailsScreen.js`)** — *Person 4*
   - Fetches event details via `GET /api/Events/{id}` using Axios.
   - Displays all fields (`eventId`, `eventName`, `location`, `eventDate`, `status`, `description`).
   - **Edit Event** and **Delete Event** (`DELETE /api/Events/{id}` with confirmation and alerts).
4. **Edit Event (`src/screens/EditEventScreen.js`)** — *Person 5*
   - Pre-populated form for editing fields and status (`Upcoming`, `Completed`, `Cancelled`).
   - **Update** / **Cancel** buttons, validation, `PUT /api/Events/{id}` via Axios, and success/error alerts.

## Shared Data Contract (Oracle ↔ EventManagerAPI ↔ React Native)

| Oracle Column | JSON Field    | API Format / Values                       |
| ------------- | ------------- | ----------------------------------------- |
| `EVENT_ID`    | `eventId`     | Number (Primary Key; returned by API)     |
| `EVENT_NAME`  | `eventName`   | String, required, max 100 chars           |
| `DESCRIPTION` | `description` | String, required, max 300 chars           |
| `LOCATION`    | `location`    | String, required, max 100 chars           |
| `EVENT_DATE`  | `eventDate`   | ISO 8601 (`YYYY-MM-DDTHH:mm:ss` on API)   |
| `STATUS`      | `status`      | `'Upcoming' \| 'Completed' \| 'Cancelled'` |

## Connecting to `EventManagerAPI`

By default, **Demo Mode** (`DEFAULT_USE_MOCK_DATA = true` in `src/config/apiConfig.js`) is enabled so all 4 screens and CRUD actions work immediately using an in-memory Axios adapter with 5 sample events.

When the `.NET 8` backend (`EventManagerAPI`) is running and reachable:

1. Tap the **Demo Data** pill on the **Events List** screen (or edit `src/config/apiConfig.js`).
2. Turn off **Demo Mode**.
3. Set the **Base URL** to a reachable **HTTP** development endpoint (since physical Android phones do not trust ASP.NET Core's local self-signed HTTPS dev cert on `https://localhost:7106` by default):
   - **Android Emulator:** `http://10.0.2.2:<HTTP_PORT>`
   - **Physical Android device via USB (`adb reverse tcp:<HTTP_PORT> tcp:<HTTP_PORT>`):** `http://127.0.0.1:<HTTP_PORT>`
   - **Physical Android device on same Wi-Fi/LAN (API listening on `0.0.0.0:<HTTP_PORT>`):** `http://<PC_LAN_IP>:<HTTP_PORT>`

Endpoints used in `src/services/eventService.js`:
- `GET /api/Events`
- `GET /api/Events/{id}`
- `POST /api/Events`
- `PUT /api/Events/{id}`
- `DELETE /api/Events/{id}`

## Run Locally

```bash
npm install
npx expo start --localhost
```

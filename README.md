# SNAPVERSE

A mobile-friendly social app frontend hosted on GitHub Pages. Creator credit: **Oduyebo Abiola**.

## Current state

The GitHub Pages frontend is a working local preview. It includes:
- Username profile setup and profile editing (preview data is stored in browser local storage).
- Direct-chat and group-chat screens.
- Story creation and viewing (24-hour expiry is represented in the UI; persistent expiry must be enforced by the server).
- Photo/video previews (local object URLs only until the media API is connected).
- AI corner UI.
- Block and report controls.
- Backend URL setting and a `GET /health` connection test.
- Responsive layout and installable web-app metadata.

**Important:** local preview data is not an online account. Messages, groups, stories and media do not reach other users until a backend is deployed and configured. The frontend does not contain API keys.

## Connect your backend

Open SNAPVERSE, select the ⚙ settings button, paste the base URL of your backend (for example, your Render service URL), and test the connection.

The frontend expects these routes. Adapt your backend to these paths or update the calls in `index.html`.

| Method | Route | Expected request / response |
|---|---|---|
| GET | `/health` | JSON health status; HTTP 200 |
| POST | `/api/auth/username` | `{ "username": "name" }`; return a safe account/session response |
| POST | `/api/chats/direct` | `{ "username": "friend" }`; return `{ "chat": { "id": "..." } }` |
| POST | `/api/groups` | `{ "name": "...", "members": ["..."] }` |
| POST | `/api/messages` | `{ "chat_id": "...", "text": "..." }` |
| POST | `/api/media` | multipart form data with `chat_id` and `file` |
| POST | `/api/ai/chat` | `{ "message": "...", "username": "..." }`; return `{ "reply": "..." }` |
| POST | `/api/safety/block` | `{ "username": "..." }` |
| POST | `/api/safety/report` | `{ "username": "...", "reason": "..." }` |

The backend should return JSON errors with a useful `message` field. Enable CORS for the exact GitHub Pages origin, including OPTIONS preflight. Use HTTPS.

## Backend requirements before public launch

- Implement real authentication and authorization. A username alone is not proof of identity; use secure server-issued sessions or another safe sign-in mechanism, and prevent username impersonation.
- Store passwords or credentials only with a secure authentication provider; never put secrets in frontend JavaScript or GitHub Pages.
- Authorize every chat, group, story, media and moderation action server-side. A user must only read conversations they belong to.
- Store media in private object storage and issue access-controlled URLs. Validate MIME type and file size on the server.
- Enforce story expiration on the server after 24 hours.
- Add rate limits, spam controls, abuse reporting review, account blocking, moderation, privacy controls and account deletion.
- Add age-appropriate safety and privacy protections before enabling public user-to-user messaging.
- Use database backups, logging that avoids message contents where possible, and secure deployment secrets.

## Deploy

GitHub Pages serves the static frontend from the repository's configured Pages branch/folder. After the commit publishes, visit:

https://inventorbl4ze.github.io/Cyberai-2/

The frontend can be installed from a supported mobile browser using its browser menu's **Add to Home screen** option.

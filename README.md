# NEXORA AI

A futuristic AI assistant platform evolving from the CYBERAI 2.0 repository.

**Creator:** Oduyebo Abiola  
**Products:** Responsive website + Android-ready Progressive Web App  
**Frontend:** HTML, CSS and JavaScript on GitHub Pages  
**Backend:** Python FastAPI  
**AI provider:** Google Gemini through a server-side API key

## Deployment
Frontend: https://inventorbl4ze.github.io/Cyberai-2/  
Default backend: https://cyberai-2.onrender.com (change using the account button).

Deploy the `backend/` directory as a Python web service. Set `GEMINI_API_KEY` in hosting secrets; optionally set `GEMINI_MODEL` and `ALLOWED_ORIGINS`. Never commit API keys.

Install with `pip install -r requirements.txt` from the backend directory and start with `uvicorn main:app --host 0.0.0.0 --port $PORT`.

## API
- `GET /health`
- `POST /api/chat` with JSON `{"message":"Hello","username":"guest"}`

## Premium
The interface contains a Premium plan preview, not an active paid subscription. Before accepting payments, add a payment provider, server-side transaction verification and webhooks, subscription records, cancellation/refund handling, and guardian-approved billing where applicable. Never collect card details in frontend code.

## Android
The responsive site is installable as a PWA. A native Android package can be produced with Capacitor after the web app and backend are tested.

## Security
Add proper authentication, per-account usage limits, abuse protection, privacy controls and account deletion before public launch. Keep all secrets on the server.

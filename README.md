# NEXORA AI

A futuristic AI assistant platform evolving from the CYBERAI 2.0 repository.

**Creator:** Oduyebo Abiola  
**Products:** Responsive website + Android-ready Progressive Web App  
**Frontend:** HTML, CSS and JavaScript on GitHub Pages  
**Backend:** Python FastAPI  
**AI provider:** OpenAI Responses API

## Deployment
Frontend: https://inventorbl4ze.github.io/Cyberai-2/  
Default backend URL in the frontend: https://cyberai-2.onrender.com

Deploy the `backend/` directory as a Python web service. Set the following environment variables in the hosting dashboard:
- `OPENAI_API_KEY` — your secret OpenAI API key (never commit it)
- `OPENAI_MODEL` — optional model available to your API project; default is `gpt-5.5`
- `ALLOWED_ORIGINS` — optional comma-separated allowed website origins

Install from the backend directory with `pip install -r requirements.txt`, then start with:
`uvicorn main:app --host 0.0.0.0 --port $PORT`.

## API
- `GET /health`
- `POST /api/chat` with JSON `{"message":"Hello","username":"guest"}`

## Premium
The frontend contains a Premium plan preview only. Subscription payments and paid entitlements are not enabled. Any future billing launch requires adult/guardian oversight, a payment provider's supported compliance process, server-side payment verification, subscription records, cancellation/refund handling, and clear pricing. Do not collect card details in frontend code.

## Android
The responsive site can be installed as a PWA. A native Android package can be prepared with Capacitor after the web app and backend have been tested.

## Security
Keep API keys in hosting secrets. Add proper authentication, per-account usage limits, abuse protection, privacy controls and account deletion before public launch. The current guest chat endpoint is a development foundation, not a production multi-user account system.

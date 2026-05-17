# FanWar 🏏⚡

FanWar is a real-time, second-screen cricket companion web application designed for hackathons. It transforms passive match viewing into an active, tribal fan battle. Fans choose their side (e.g., CSK vs RCB), answer AI-generated prediction questions live during the match, react in real-time with other fans, and see AI-generated rivalry images at the end of each over.

## 🌟 Features

* **🏏 Live Match Syncing:** The app follows the match over-by-over. Questions trigger on the 1st and 4th balls of every over.
* **🎯 AI Predictions (Gemini 1.5 Flash):** Generates context-aware, hyper-specific prediction questions based on the live match state.
* **⚡ Reaction War:** A real-time, synchronized reaction bar where fans spam emojis. Real-time Firebase listeners sync the counts instantly across all clients.
* **📸 AI Over Battle Art (Gemini 2.0 Flash Imagen):** At the end of every over, an AI-generated image representing the current state of the fan war (winning vs losing team) explodes onto the screen.
* **🎤 AI Commentary:** Real-time, biased commentary lines injected into the feed using Gemini 1.5.
* **📋 Tabbed Experience:** 
  - **War:** Live reaction spamming
  - **Trivia:** Static expandable team trivia
  - **Predict:** The live questions (auto-switches here when a question is ready)
  - **Overs:** Gallery of all completed AI-generated over battle images
  - **Live:** Rolling live AI commentary
  - **Score:** Detailed live scorecard

## 🔌 API Integrations & Dummy Fallbacks

FanWar is built to be resilient for hackathon presentations. Every external API call has a silent, seamless dummy fallback. If rate limits are hit or network fails, the user experience never breaks.

### 1. Cricket Data (CricAPI)
* **Real API:** Fetches `currentMatches` and `match_scorecard` from `api.cricapi.com`. Looks for a live "CSK vs RCB" match.
* **Dummy Data:** If no match is found, or the quota is exceeded, the app falls back to a highly realistic, hardcoded CSK vs RCB simulation state. It includes a simulated ball-by-ball ticker that advances the game state automatically.

### 2. Generative AI Text (Gemini 1.5 Flash)
* **Real API:** Generates questions and commentary via `generativelanguage.googleapis.com`.
* **Dummy Data:** If the API fails or quota limits are hit, the app falls back to a robust set of pre-written, highly engaging questions and commentary strings.

### 3. Generative AI Images (Gemini 2.0 Flash / Imagen)
* **Real API:** Generates the end-of-over rivalry images using `gemini-2.0-flash-preview-image-generation`.
* **Dummy Data:** If generation fails, it falls back to providing a gradient placeholder or a static fallback image to keep the flow moving without errors.

## 🛠️ Tech Stack
* **Frontend:** React (Vite), vanilla CSS (Hotstar-inspired dark theme)
* **Backend / State:** Firebase Firestore (for syncing reactions and war scores)
* **AI:** Google Gemini API
* **Audio:** Native Web Audio API (synthesized sounds, no external files)

## 🚀 Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the dev server:
   ```bash
   npm run dev
   ```
3. Open `http://localhost:5173` in a mobile-responsive view.

Enjoy the war! 🦁🔴
# fanwars-apl

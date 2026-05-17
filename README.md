# FanWar 🏏⚡

FanWar is a real-time, second-screen cricket companion web application. It transforms passive match viewing into an active, high-energy fan battle. Fans choose their side (CSK vs RCB), answer real-time stats-based trivia, spam live floating reactions, and track live scorecards.

---

## 🌟 Core Features

* **🏏 Live Match Syncing:** The app dynamically tracks match progress over-by-over.
* **🎯 Stats & Predict Trivia (4 Options):** Features context-aware, hyper-specific stats questions with live visual feedback.
* **⚡ Reaction War:** A real-time, synchronized reaction bar where fans trigger live floating emoji clouds synced instantly across all users.
* **📸 Over-by-Over Battle Art:** At the end of every over, an image representing the current state of the fan war is displayed.
* **📋 Tabbed Deck Experience:**
  * **War:** Live floating reaction battle
  * **Trivia:** Static historical team records
  * **Predict:** Real-time stats questions (auto-focuses when new questions arrive)
  * **Overs:** Gallery of completed over-by-over battle images
  * **Live:** Dynamic rolling commentary feed
  * **Score:** Highly detailed glassmorphic live scorecard

---

## 📊 Live Data Connection Points

Currently, the app utilizes highly optimized simulated tickers and fallbacks for seamless demonstrations. In production, these can be instantly replaced with live data feeds:

1. **Cricket Scorecard Feed:**
   * *Status:* Current score, overs, and wickets are simulated.
   * *Connection:* Bind the CricAPI or Sportradar REST endpoints to `useCricketData.js` to update state dynamically from live matches.
2. **Predict & Trivia Question Deck:**
   * *Status:* Pre-compiled stats trivia is generated from a localized history engine.
   * *Predict Tab:* Designed for real-time live predictions (e.g., *"Will Virat Kohli score 10+ runs in the next over?"*).
   * *Trivia Tab:* Designed for checking past match stats and history (e.g., *"Did MS Dhoni score 63 off 19 balls in CLT20 2013?"*).
   * *Connection:* Hook the trivia question state directly to a sports database API to draw infinite live-stat quizzes.

---

## 🛠️ Architecture

* **Frontend:** React (Vite) + Tailwind-free Vanilla CSS
* **Backend:** Firebase Firestore (for syncing reaction wars and live fan metrics)
* **Audio:** Web Audio API (native synthesized sound waves)

Enjoy the war! 🦁🔴

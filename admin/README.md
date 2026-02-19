# GlitchOS 17.0

A cyberpunk-themed Progressive Web App (PWA) designed for an immersive event experience. Mimics a hacked iOS interface with real-time features powered by Firebase.

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
Ensure you have a `.env` file in the root directory with your Firebase configuration (see `.env.example`).

### 3. Run Development Server
```bash
npm run dev
```
Access the app at `http://localhost:5173`.

## 📱 Features

*   **Mobile-First UI**: Custom iPhone frame, Dock, and Home Screen.
*   **Real-Time State**: Global game phase and notifications synced via Firebase.
*   **Apps**:
    *   **BlackMarket**: Buy/Sell items with virtual currency.
    *   **Terminal**: Puzzle solving interface.
    *   **DefenseGrid**: Phase-locked minigame placeholder.
    *   **DarkWeb**: Dare store.
    *   **Cam**: Filtered camera view.
*   **Admin Dashboard**: Control game flow and send alerts.

## 🔑 Admin Access

Access the "God Mode" dashboard at:
`http://localhost:5173/admin`

*   **Unlock Phases**: Click on a Phase to unlock it for all users.
*   **Send Alerts**: Broadcast messages to all connected devices.

## 🛠 Tech Stack

*   React + TypeScript
*   Vite
*   Tailwind CSS
*   Firebase (Realtime Database, Auth)
*   Framer Motion

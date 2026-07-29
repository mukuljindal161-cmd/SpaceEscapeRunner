🚀 Space Escape Runner
A simple, fast-paced arcade dodge game built with React Native and Expo. Pilot your spaceship, dodge falling asteroids, rack up your score, and beat your personal high score!
Built entirely with React Native `View` components and shapes — no image assets required.
---
🎮 Gameplay
Move your spaceship left and right to avoid falling asteroids. Every asteroid you dodge increases your score. One collision ends the game. Your highest score is saved locally and persists across sessions.
---
✨ Features
Pure shape-based graphics — spaceship and asteroids drawn using React Native `View`s and styling, no images
Left / right movement controls with screen-boundary detection
Falling asteroids spawned at random positions with a continuous game loop
Collision detection between the spaceship and asteroids
Game Over screen with final score
Restart functionality that fully resets the game state
Persistent high score stored on-device using AsyncStorage
Modern UI with a gradient background and smooth animations
---
🛠️ Tech Stack
React Native
Expo
Expo Router (file-based navigation)
AsyncStorage — local high-score persistence
expo-linear-gradient — gradient background
---
📋 Prerequisites
Before running the project, make sure you have:
Node.js (LTS version recommended)
npm (comes with Node.js) or yarn
Expo Go app installed on your Android/iOS device
A code editor such as VS Code
---
🚀 Getting Started
1. Clone the repository
```bash
git clone https://github.com/mukuljindal161-cmd/SpaceEscapeRunner.git
cd SpaceEscapeRunner
```
2. Install dependencies
```bash
npm install
```
3. Start the development server
```bash
npx expo start
```
4. Run the app
Open the Expo Go app on your phone.
Scan the QR code shown in the terminal or browser.
The app will load on your device.
You can also press `a` to open on an Android emulator or `i` for an iOS simulator.
---
📦 Building for Android
This project is configured to be built into a standalone Android app using EAS Build:
```bash
# Install EAS CLI
npm install -g eas-cli

# Log in to your Expo account
eas login

# Configure the project for EAS builds
eas build:configure

# Generate an installable APK
eas build -p android --profile preview

# Generate an AAB (for Google Play Store submission)
eas build -p android --profile production
```
---
📁 Project Structure
```
SpaceEscapeRunner/
├── app/
│   ├── (tabs)/
│   │   ├── index.tsx      # Main game screen (logic + UI)
│   │   ├── explore.tsx
│   │   └── _layout.tsx    # Tab navigation layout
│   ├── _layout.tsx        # Root layout
│   └── modal.tsx
├── assets/                # App icon and splash assets
├── components/             # Reusable UI components
├── constants/                # Shared constants
├── hooks/                       # Custom React hooks
├── app.json                # Expo configuration
├── package.json            # Dependencies and scripts
└── README.md
```
---
🎯 How to Play
Tap Start Game.
Use Move Left and Move Right to steer your spaceship.
Dodge the falling asteroids.
Survive as long as you can and beat your high score!
Tap Restart after a Game Over to play again.
---
🗺️ Roadmap / Future Improvements
Increasing difficulty (asteroid speed ramps up over time)
Multiple asteroids on screen at once
Sound effects and background music
Power-ups and shields
Global leaderboard
Publish to the Google Play Store
---
🤝 Contributing
Contributions, issues, and feature requests are welcome! Feel free to open an issue or submit a pull request.
---
👤 Author
**Mukul Jindal**
Built as a beginner-friendly React Native + Expo learning project.
GitHub: @mukuljindal161-cmd

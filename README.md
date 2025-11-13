# Health Monitor - React Native App

A health monitoring app built with React Native, Expo, and Bluetooth Low Energy (BLE) to connect with ESP32 sensors.

## 🚀 Installation

### 1. Install Dependencies

```bash
cd health-monitor
npm install
```

### 2. Install Required Expo Packages

```bash
npx expo install react-native-ble-plx
npx expo install expo-sqlite
npx expo install @react-navigation/native @react-navigation/stack
npx expo install react-native-screens react-native-safe-area-context
npx expo install react-native-reanimated
npx expo install expo-linear-gradient
npx expo install @expo/vector-icons
```

## 📱 Running the App

### Development Build (Required for BLE)

Since this app uses Bluetooth Low Energy, you **cannot use Expo Go**. You need to create a development build:

```bash
# For Android
eas build -p android --profile development

# For iOS
eas build -p ios --profile development
```

### Start Development Server

```bash
npx expo start --dev-client
```

## 🔧 Configuration

Make sure your `app.json` includes BLE permissions and the app is configured correctly (already included in this setup).

## 📋 Features

- ✅ User authentication (login/register)
- ✅ Bluetooth Low Energy connection to ESP32
- ✅ Real-time temperature and heart rate monitoring
- ✅ Local SQLite database for measurements
- ✅ Weekly health reports with charts
- ✅ Beautiful gradient UI with animations

## 🔌 ESP32 Setup

Upload the provided ESP32 code to your device. Make sure the UUIDs match between the app and ESP32 code.

## 📝 Notes

- Bluetooth and location permissions are required on Android
- The app stores data locally using SQLite
- All measurements are saved and can be viewed in the weekly report

## 🎨 Tech Stack

- React Native + Expo
- React Navigation
- React Native Reanimated
- Expo SQLite
- React Native BLE PLX
- Expo Linear Gradient

---

Built with ❤️ for health monitoring

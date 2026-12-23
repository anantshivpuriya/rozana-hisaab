# Rozana Hisaab

An offline-first mobile app built with **React Native**, **Expo (SDK 58, TypeScript)**, and **Expo Router** for tracking daily recurring Indian household deliveries (Milk, 20L Water Jars, Tiffin, Newspaper, etc.) and automatically calculating monthly bills in INR (₹).

## Features

- **Services Tab:** Pre-loaded with **Milk** (`₹65 / Litre`) and **RO Water Jar** (`₹30 / Jar`). Add, edit, pause/resume, and delete recurring services with icon categories, units (`Litre`, `Jar`, `Meal`, `Packet`), rate (₹), and default daily quantity.
- **Today Tab:** Monthly running total (₹) summary card and quick 1-tap **Delivered**, **Skipped**, and **`+ / -`** stepper actions for each active service, plus a shortcut to mark all pending items done.
- **Calendar Tab:** Service pill selector with a color-coded monthly grid (Green = Default, Blue = Extra/Edited, Red = Skipped, Neutral = Unlogged) and a bottom-sheet modal to log or edit any past or present date with optional notes (e.g., *"Guests at home"*).
- **Bills Tab:** Month switcher with Delivered Days, Skipped Days, Total Quantity, Rate (₹), and Total Payable (₹) per service, **Mark as Paid / Unpaid** toggle per service per month, and **Share Bill / Share All** buttons generating WhatsApp-ready breakdowns.
- **100% Offline:** All data persists locally on the device using `@react-native-async-storage/async-storage`.

## Run on Your Phone (Expo Go)

1. Install **Node.js** on your computer and **Expo Go** on your phone (Play Store / App Store).
2. Clone the repository and start Expo:

```bash
git clone https://github.com/anantshivpuriya/rozana-hisaab.git
cd rozana-hisaab
npm install
npx expo start
```

> If your phone and computer are on different Wi-Fi networks, run `npx expo start --tunnel` instead.

3. Scan the QR code shown in the terminal using **Expo Go** (Android) or the **Camera app** (iOS).

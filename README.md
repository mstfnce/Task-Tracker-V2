# Task Tracker

A goal and task tracker built with React Native, Expo and TypeScript. It is a ground-up rewrite of my earlier [Java Android app](https://github.com/mstfnce/Task-Tracker-App).


## Features

- Three task types: one-off to-dos with optional sub-steps, repeating counters (once or several times a day) and amount goals
- The most urgent task sits on top; tap the dial to add progress or finish the next step
- Day plan showing how much is due per day, and a 14-day timeline that marks tasks behind pace
- Enter a custom amount on the detail screen
- History and notes tabs across all tasks
- Dated progress history for goals and counters
- Dated notes on each task
- Finished tasks are grouped at the bottom
- Overdue tasks are highlighted
- Undo after deleting a task
- Five accent colors, chosen in settings
- Light and dark themes, English and Turkish, both following the device by default
- All data stays on the device in SQLite

## Tech stack

Expo SDK 58, React Native, TypeScript (strict), Expo Router, expo-sqlite, react-native-svg

## Getting started

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go. In development, sample tasks are added to a new database.

## Project structure

```
src/
  app/         Screens (file-based routes)
  components/  Shared UI
  context/     Theme and language settings
  data/        Sample tasks for development
  db/          Schema, migrations and queries
  i18n/        English and Turkish text
  theme/       Colors
  types/       Task types and calculations
  utils/       Date and number helpers
```

## Design notes

- Progress is stored as dated entries, not a single number. The total is computed from them.
- Limits are applied in SQL, so rapid taps cannot push progress past the target.
- Deleted tasks are hidden first and removed once the undo period ends.
- Schema changes are appended to a list of migrations tracked with `PRAGMA user_version`.

## License

[MIT](LICENSE)

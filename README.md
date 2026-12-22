# Task Tracker

A goal and task tracker built with React Native, Expo and TypeScript. It is a ground-up rewrite of my earlier [Java Android app](https://github.com/mstfnce/Task-Tracker-App), keeping its layout with a new monochrome design.

<p>
  <img src="docs/screenshots/home.jpg" width="200" alt="Home screen, light theme" />
  <img src="docs/screenshots/home-dark.jpg" width="200" alt="Home screen, dark theme in Turkish" />
  <img src="docs/screenshots/detail.jpg" width="200" alt="Task detail screen" />
  <img src="docs/screenshots/new-task.jpg" width="200" alt="New task form" />
</p>

<sub>Screenshots are from a browser build with sample data.</sub>

## Features

- Two kinds of tasks: a numeric target, or a list of steps
- Add progress from the list with one tap, or enter an amount on the detail screen
- Dated progress history for numeric tasks
- Dated notes on each task
- Filter by status; sort by due date, progress or newest
- Overdue tasks are highlighted
- Undo after deleting a task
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
  context/     Theme, language and sort settings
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

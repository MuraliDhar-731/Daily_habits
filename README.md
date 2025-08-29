# Habit Tracker (Expo + TypeScript)

A minimal, local-first habit tracker. Add habits, toggle daily completion, see streaks, and set local reminders.

## Quick start

```bash
npm install
# align dependency versions to Expo SDK 53
npx expo install --fix
npm run start
```

Scan the QR with **Expo Go** on your phone.

## Tech

- Expo SDK 53 (React Native 0.79, React 19)
- SQLite (expo-sqlite) for storage
- expo-notifications for local reminders
- React Navigation (native-stack)

## Folders

```
src/
  components/
  hooks/
  screens/
  utils/
```

## Notes

- Local notifications fire on-device time at the HH:MM you set on each habit.
- Long-press a habit on **Home** to open its history.
- Data is stored locally in `habits.db` (SQLite).


## Multi-count habits
- Set a **Goal per day** when adding a habit (e.g., 8 for water).  
- On Home, use **+ / −** to adjust today's count; the green check fills once count ≥ goal.

## Cloud backup (Supabase)
This project includes optional backup/restore using Supabase.

1. Create a free Supabase project → copy **Project URL** and **anon** key.
2. In your shell (or `.env` file), set:
   ```bash
   export EXPO_PUBLIC_SUPABASE_URL='https://YOUR-PROJECT.supabase.co'
   export EXPO_PUBLIC_SUPABASE_ANON_KEY='ey...'
   ```
3. Create two tables (SQL editor):
   ```sql
   create table if not exists habits (
     id text primary key,
     name text not null,
     icon text,
     color text,
     schedule text not null,
     goalPerDay int,
     reminderTime text,
     notificationId text,
     createdAt text not null,
     archivedAt text
   );

   create table if not exists habit_logs (
     id text primary key,
     habitId text not null,
     date text not null,
     completed int not null,
     createdAt text not null,
     count int,
     unique (habitId, date)
   );
   ```
4. Run the app with those env vars in place:
   ```bash
   npm install
   npx expo install --fix
   npm run start
   ```
5. In the app, tap **Backup ⬆︎** to upload; **Restore ⬇︎** to fetch.

> Note: Restore currently **fetches** data; you can extend it to merge into local DB.


## Google Sign-in (Firebase Auth)

1. Create a Firebase project and enable **Google** as a sign-in provider.
2. Copy the config (API key, projectId, appId, authDomain) into `.env` vars (see `.env.sample`).
3. Create Google OAuth client IDs in Google Cloud Console:
   - **Expo client** (for Expo Go)
   - **iOS**, **Android**, and **Web** (optional)
4. Set these in your env:
   ```bash
   export EXPO_PUBLIC_FIREBASE_API_KEY=...
   export EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=...
   export EXPO_PUBLIC_FIREBASE_PROJECT_ID=...
   export EXPO_PUBLIC_FIREBASE_APP_ID=...
   export EXPO_PUBLIC_GOOGLE_EXPO_CLIENT_ID=...
   export EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=...
   export EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=...
   export EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=...
   ```
5. Install and run:
   ```bash
   npm install
   npx expo install --fix
   npm run start
   ```
6. You’ll see a **Google** button. After login, your profile appears on the Home header, and you can **Sign out** from there.

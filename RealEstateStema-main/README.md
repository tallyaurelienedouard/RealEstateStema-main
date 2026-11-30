# City Estate – Real Estate Management App

Application Development project – team **Ema & Stan**.
React Native (Expo SDK 58) mobile app with a Supabase (PostgreSQL) database.

## Week 2 deliverable

| Requirement (brief) | Where |
|---|---|
| First user input (username / password) | `src/screens/LoginScreen.js`, `src/screens/RegisterScreen.js` |
| Three GUI screens apart from login | `PropertyListScreen`, `PropertyDetailsScreen`, `MyPropertiesScreen` (+ `AssignedPropertiesScreen`, `AccountScreen`) |
| Connection to database | `src/lib/supabase.js`, `src/services/`, SQL scripts in `database/` |
| Continued use of Trello | City Estate – App Dev Project board |

## Run the app

1. `npm install`
2. Copy `.env.example` to `.env` and paste the Supabase Project URL and publishable key.
3. `npx expo start -c`, then scan the QR code with **Expo Go**.

## Database (Supabase > SQL Editor, in this order, once)

1. `database/01_schema.sql` – 9 tables, keys and constraints
2. `database/02_auth_and_security.sql` – profile trigger, status history, Row Level Security policies
3. Create the 5 test accounts (Authentication > Users > Add user), then `database/03_seed_data.sql`

## Project structure

```
src/
  App.js          root: App -> AuthProvider -> RootNavigator
  assets/         icons and images
  components/     reusable UI (PropertyCard, StatusBadge, FormInput, PrimaryButton…)
  context/        AuthContext – logged-in user shared with every screen
  hooks/          useFocusLoader – loads a list each time a screen is shown
  lib/            supabase.js – database connection
  navigation/     RootNavigator + tabs of each role
  screens/        one file per screen
  services/       all database calls (screens never call Supabase directly)
  theme.js        colours and spacing
  utils/          formatting helpers
database/         SQL scripts for Supabase
```

## Test accounts (created by the team, see 03_seed_data.sql)

| Email | Role |
|---|---|
| tom.buyer@cityestate.test | Buyer |
| sam.seller@cityestate.test | Seller |
| sophie.seller@cityestate.test | Seller |
| alice.agent@cityestate.test | Agent |
| ben.agent@cityestate.test | Agent |

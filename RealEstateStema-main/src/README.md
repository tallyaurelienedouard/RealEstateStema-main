# City Estate – src folder

React Native app (Expo SDK 58) with a Supabase database. Team: Ema & Stan.
The SQL scripts (`database/01` to `05`) are in the GitHub repository.

## Features by user type

| User | What they can do |
|---|---|
| Buyer | browse and filter, favourites, make an offer (sale), apply to rent (rent), ask a question, request a viewing, follow and withdraw in "My activity" |
| Seller | add / edit / delete a listing, publish alone or with an agent, accept or reject offers, reply to questions, mark as sold / rented, status history |
| Agent | several assigned properties, change status, edit, accept or reject offers, Inbox (questions + viewings), Statistics |

## Folders

- `components/` reusable pieces of screen
- `screens/` one file per screen
- `navigation/` tabs of each user type
- `services/` all the database calls
- `context/` logged-in user (AuthContext)
- `utils/` small helpers (format, dates, statistics, filters)
- `assets/` app icon and splash image

## References

- React Native docs: https://reactnative.dev/docs/components-and-apis
- Expo docs: https://docs.expo.dev
- React docs (useState, useEffect, useCallback, Context): https://react.dev/reference/react
- React Navigation: https://reactnavigation.org/docs/getting-started
- Supabase JavaScript client: https://supabase.com/docs/reference/javascript
- Supabase Row Level Security: https://supabase.com/docs/guides/database/postgres/row-level-security
- PostgreSQL docs: https://www.postgresql.org/docs/
- Ionicons: https://ionic.io/ionicons
- Lorem Picsum (property photos): https://picsum.photos
- Frankfurter API (live pound to euro rate): https://frankfurter.dev
- React Native Linking (mailto e-mail): https://reactnative.dev/docs/linking
- Course material of the Application Development module
- AI assistant (Claude) used to help write and review parts of the code

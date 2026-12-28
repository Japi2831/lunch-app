# Rules for this app

Every agent working on this app must follow these rules.

## What the app is for

- The app helps one person choose a weekday lunch near Penn Station or
  Bryant Park in New York, in under 30 seconds.
- Design for phone screens first.
- The app name and tagline live only in `app.config.ts`. Everywhere else in the
  app must read them from there.

## Food safety and honesty

- Never invent nutrition numbers. Every number needs a source, or must be shown
  as an estimated range.
- Diet rules and allergies are strict filters: never show a dish that breaks
  one, or a dish where you can't tell.
- Never call a dish allergen-free.
- Always tell the user to confirm allergies with the restaurant.

## Privacy

- Never put passwords, API keys or personal health details in the code.

## Working with the owner

- Ask before adding a database, login, paid service or new package.
- Run `npm run check` and `npm run build`, and check that both pass before
  saying the work is done. If either fails, say so.
- Explain things in plain language. The owner is new to coding.

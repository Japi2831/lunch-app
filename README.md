# Lunch app

A one-page web app you can add to your phone's home screen. It suggests
vegetarian, dairy-free lunches near Penn Station and Bryant Park, using each
restaurant's own published nutrition numbers. There is no database, login or AI.

## Run it

You need [Node.js](https://nodejs.org) 22.18 or newer.

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:3000.

## Where things are

| To change | Edit |
| --- | --- |
| App name and tagline | `app.config.ts` |
| Restaurants, dishes and nutrition | `data/dishes.ts` |
| How picks are ranked | `data/picks.ts` |
| Page layout | `app/page.tsx` and `app/lunch-list.tsx` |
| Colours and spacing | `app/globals.css` |
| Install settings | `app/manifest.ts` |
| Icons | `public/icons/` and `app/apple-icon.png` (`icon.svg` is the original drawing) |

## Check it before publishing

```bash
npm run check
```

```bash
npm run build
```

GitHub runs both of these on every pull request.

## Add it to your phone

The app first needs to be online at an `https://` address.

- **iPhone (Safari):** Share, then Add to Home Screen.
- **Android (Chrome):** the three-dot menu, then Add to Home screen or Install.

If you rename the app after installing it, remove it from the home screen and
add it again to see the new name.

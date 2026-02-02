# MongoDB Compass

Use Compass to browse the data created by the backend when `MONGO_URI` is set.

## Connection string
```
mongodb://127.0.0.1:27017/tour_explor
```

## Default database name
If `MONGO_DB` is not set, the app uses:
```
tour_explor
```

## What to expect
- Empty DB until the backend runs with `MONGO_URI` set.
- Collections appear only after activity (login, contact, bookings, etc.).

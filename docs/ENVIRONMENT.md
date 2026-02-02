# Environment variables

## Backend
- `MONGO_URI`: Enables MongoDB persistence when set.
- `MONGO_DB`: Optional database name override.
- `HOST`: Bind host (default `127.0.0.1`).
- `PORT`: Bind port (default `4200`).
- `ADMIN_PASSWORD`: Override seeded admin password.
- `ADMIN_MFA_SECRET`: Override seeded admin TOTP secret.
- `PROFILE_ENCRYPTION_KEY`: AES key material for profile encryption.
- `COOKIE_SECURE`: Set to `false` for local HTTP development.

## Frontend
No required environment variables by default. If you add custom values,
prefix them with `VITE_`.

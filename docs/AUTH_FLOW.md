# Auth flow

## Register
1) `POST /auth/register` with email, password, full name
2) Receive `userId`, `verificationToken`, `mfaSecret`
3) Verify email with `POST /auth/verify-email`

## Login
1) `POST /auth/login` with email + password
2) If MFA required, `POST /auth/mfa` with `userId` + TOTP token
3) Session cookie `te_session` is issued on success

## Logout
`POST /auth/logout` to invalidate the session and clear the cookie.

---

## How to connect admin MFA

The admin account uses TOTP (Time-based One-Time Password). You can either use a real authenticator app or a bypass for local dev.

### Option A: Real MFA (authenticator app)

1. **Get the admin TOTP secret**
   - Default secret: `JBSWY3DPEHPK3PXP` (Base32).
   - Or set `ADMIN_MFA_SECRET` in backend `.env` to your own Base32 secret.

2. **Add it to an authenticator app**
   - **Google Authenticator** (Android/iOS): Open app → **+** (or “Add”) → **Enter a setup key** → Account name: `Tour Explor Admin` (or any name) → Key: `JBSWY3DPEHPK3PXP` → Add.
   - **Microsoft Authenticator**: Add account → Other (Google, etc.) → Enter the key manually → Name: `Tour Explor Admin`, Key: `JBSWY3DPEHPK3PXP`.
   - **Authy**: Add account → Enter key manually → Name: `Tour Explor Admin`, Key: `JBSWY3DPEHPK3PXP`.

3. **Log in as admin**
   - Email: your admin email (e.g. `nirajan20@gmail.com`).
   - Password: your admin password.
   - When asked for **MFA Token**, open the authenticator app and enter the current 6-digit code for “Tour Explor Admin”.

4. **Do not** set `ADMIN_SKIP_MFA=true` when using real MFA.

### Option B: Skip MFA (local dev only)

1. In backend `.env` add: `ADMIN_SKIP_MFA=true`
2. Restart the backend.
3. When logging in as admin, at **MFA Token** enter **000000** (six zeros).
4. Use this only for local development; do not use in production.

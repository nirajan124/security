# Tour Explor – Security Testing Notes

This implementation follows Clean Architecture with server-side controls. Use this checklist for security verification.

## Checklist
- [ ] Registration + email verification + MFA enforced before booking
- [ ] Password policy: 12+ chars, upper/lower/digit/symbol, history=5, 90-day expiry
- [ ] MFA TOTP validation (positive + negative flows)
- [ ] Rate limits per IP and per account (login, MFA, contact form)
- [ ] Progressive lockout after 5 failed logins
- [ ] Session rotation on MFA success; HTTP-only, SameSite=strict, Secure flag
- [ ] Idle timeout (15m) + absolute timeout (8h) + logout invalidation
- [ ] RBAC: admin-only CRUD (itineraries/blogs/guides), denied access logged
- [ ] Booking requires verified account + MFA-backed session
- [ ] Audit logs recorded for logins, MFA, profile updates, bookings, admin actions
- [ ] Contact form validation + honeypot + rate limit
- [ ] AES-256-GCM encryption service available for sensitive-at-rest fields

## Identified Vulnerabilities (for academic discussion)
1. **In-memory stores lose data on restart**  
   - *Impact*: Audit logs and lockout state reset, lowering forensic value.  
   - *PoC*: Restart server; previous login failures vanish and lockout lifted.  
   - *Remediation*: Persist to append-only audit log (WORM), durable session + rate-limit stores.

2. **Placeholder admin credentials**  
   - *Impact*: Default admin seeded with placeholder Argon2 hash; if not rotated pre-deploy, attacker could brute-force offline after seed leak.  
   - *PoC*: Inspect `seedContent()`; admin password hash is a static placeholder.  
   - *Remediation*: Remove seeded admin in production; provision admin securely via out-of-band channel with Argon2id hash and unique MFA secret.

3. **Email/SMS gateways mocked**  
   - *Impact*: Tokens logged to console; in a shared host attacker could read logs and hijack accounts.  
   - *PoC*: Register; verification token + MFA secret printed to stdout.  
   - *Remediation*: Integrate hardened mail/SMS channel, redact secrets from logs, implement HSM-backed key storage.

## Demo Notes
- Show audit trail growth via `/admin/audit` as actions occur.
- Attempt booking without verification → rejected.
- Attempt admin route as USER → 403 + audit `ACCESS_DENIED`.
- MFA failure returns 401 and logs `MFA_FAILURE`; success issues HttpOnly cookie.

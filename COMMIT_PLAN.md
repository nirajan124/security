Suggested granular commit plan (50 meaningful commits)

1. chore: init backend package metadata
2. chore: add node scripts and runtime config (ES modules)
3. feat(domain): add email value object with validation
4. feat(domain): add role value object with admin helper
5. feat(domain): add password policy value object
6. feat(domain): add price rule value object with tier calculation
7. feat(domain): add user entity with lockout fields
8. feat(domain): add itinerary entity and day structure
9. feat(domain): add guide entity
10. feat(domain): add booking entity
11. feat(domain): add blog entity
12. feat(domain): add audit log entity and actions
13. feat(app): define user repository port
14. feat(app): define itinerary repository port
15. feat(app): define booking repository port
16. feat(app): define blog repository port
17. feat(app): define guide repository port
18. feat(app): define audit logger port
19. feat(app): define password hasher port
20. feat(app): define encryption service port
21. feat(app): define MFA service port
22. feat(app): define mail service port
23. feat(app): define session store port
24. feat(app): define verification store port
25. feat(app): define rate limiter port
26. feat(usecase): implement register user with policy + MFA secret
27. feat(usecase): implement login with rate limits and lockout
28. feat(usecase): implement MFA verification and session issuance
29. feat(usecase): implement email verification use case
30. feat(usecase): implement update profile with audit logging
31. feat(usecase): implement booking with verified-account check
32. feat(usecase): implement admin create itinerary with RBAC
33. feat(usecase): implement admin create blog with RBAC
34. feat(usecase): implement admin create guide with RBAC
35. feat(usecase): implement password reset request
36. feat(usecase): implement password reset with history enforcement
37. feat(infra): add in-memory user repository
38. feat(infra): add in-memory itinerary repository
39. feat(infra): add in-memory booking repository
40. feat(infra): add in-memory blog repository
41. feat(infra): add in-memory guide repository
42. feat(infra): add in-memory audit logger
43. feat(infra): add Argon2 password hasher
44. feat(infra): add AES-GCM encryption helper
45. feat(infra): add TOTP MFA provider
46. feat(infra): add rate limiter implementation
47. feat(infra): add session store implementation
48. feat(infra): add verification store
49. feat(api): wire express presentation layer with routes and validators
50. feat(frontend): craft landing page with forest theme and secure contact form
51. docs: add security testing notes and vulnerability discussion
52. docs: add commit plan readme section

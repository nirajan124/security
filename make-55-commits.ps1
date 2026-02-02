# Create ~55 commits and push to https://github.com/nirajan124/security
# Run from: tour folder
$ErrorActionPreference = "Stop"
$root = if ($PSScriptRoot) { $PSScriptRoot } else { Get-Location }
Set-Location $root

# Fresh repo
if (Test-Path .git) { Remove-Item -Recurse -Force .git -ErrorAction SilentlyContinue }
git init | Out-Null
git config user.email "nirajan124@users.noreply.github.com"
git config user.name "nirajan124"
git remote add origin https://github.com/nirajan124/security.git 2>$null

function Commit { param($paths, $msg)
  foreach ($p in $paths) { if (Test-Path $p) { git add $p } }
  $st = git status --short 2>$null
  if ($st) { git commit -m $msg 2>&1 | Out-Null; return 1 }; return 0
}

$n = 0
# 1-5
$n += Commit @(".gitignore", ".editorconfig") "chore: add gitignore and editorconfig"
$n += Commit @("backend/package.json") "chore: init backend package"
$n += Commit @("backend/package-lock.json") "chore: backend dependencies"
$n += Commit @("backend/.env.example", "backend/server.js") "chore: backend entry and env example"
$n += Commit @("backend/src/config/security.js", "backend/src/config/mongo.js") "feat(config): security and mongo config"
# 6-12 domain value objects
$n += Commit @("backend/src/domain/value-objects/Email.js") "feat(domain): email value object"
$n += Commit @("backend/src/domain/value-objects/Role.js") "feat(domain): role value object"
$n += Commit @("backend/src/domain/value-objects/PasswordPolicy.js") "feat(domain): password policy"
$n += Commit @("backend/src/domain/value-objects/Price.js", "backend/src/domain/value-objects/PriceRule.js") "feat(domain): price and price rule"
$n += Commit @("backend/src/domain/value-objects/Difficulty.js") "feat(domain): difficulty value object"
$n += Commit @("backend/src/domain/entities/User.js") "feat(domain): user entity"
$n += Commit @("backend/src/domain/entities/Itinerary.js", "backend/src/domain/entities/Booking.js") "feat(domain): itinerary and booking entities"
# 13-20 domain entities + ports
$n += Commit @("backend/src/domain/entities/Guide.js", "backend/src/domain/entities/Blog.js") "feat(domain): guide and blog entities"
$n += Commit @("backend/src/domain/entities/AuditLog.js", "backend/src/domain/entities/ContactMessage.js", "backend/src/domain/entities/Package.js") "feat(domain): audit, contact, package entities"
$n += Commit @("backend/src/application/ports/UserRepository.js", "backend/src/application/ports/ItineraryRepository.js", "backend/src/application/ports/BookingRepository.js") "feat(ports): user, itinerary, booking ports"
$n += Commit @("backend/src/application/ports/BlogRepository.js", "backend/src/application/ports/GuideRepository.js", "backend/src/application/ports/PackageRepository.js") "feat(ports): blog, guide, package ports"
$n += Commit @("backend/src/application/ports/AuditLogger.js", "backend/src/application/ports/PasswordHasher.js", "backend/src/application/ports/EncryptionService.js") "feat(ports): audit, hasher, encryption ports"
$n += Commit @("backend/src/application/ports/MfaService.js", "backend/src/application/ports/MailService.js", "backend/src/application/ports/SessionStore.js") "feat(ports): MFA, mail, session ports"
$n += Commit @("backend/src/application/ports/VerificationStore.js", "backend/src/application/ports/RateLimiter.js") "feat(ports): verification and rate limiter ports"
$n += Commit @("backend/src/application/use-cases/RegisterUser.js", "backend/src/application/use-cases/LoginUser.js") "feat(usecase): register and login"
# 21-30 use cases
$n += Commit @("backend/src/application/use-cases/VerifyMfa.js", "backend/src/application/use-cases/VerifyEmail.js") "feat(usecase): MFA and email verification"
$n += Commit @("backend/src/application/use-cases/UpdateProfile.js", "backend/src/application/use-cases/BookTrip.js") "feat(usecase): update profile and book trip"
$n += Commit @("backend/src/application/use-cases/GetPublicPackages.js") "feat(usecase): get public packages"
$n += Commit @("backend/src/application/use-cases/AdminCreateItinerary.js", "backend/src/application/use-cases/AdminCreateBlog.js", "backend/src/application/use-cases/AdminCreateGuide.js") "feat(usecase): admin create itinerary, blog, guide"
$n += Commit @("backend/src/application/use-cases/AdminDeleteItinerary.js", "backend/src/application/use-cases/AdminDeleteBlog.js", "backend/src/application/use-cases/AdminDeleteGuide.js") "feat(usecase): admin delete itinerary, blog, guide"
$n += Commit @("backend/src/application/use-cases/RequestPasswordReset.js", "backend/src/application/use-cases/ResetPassword.js") "feat(usecase): password reset"
$n += Commit @("backend/src/infrastructure/persistence/InMemoryUserRepository.js", "backend/src/infrastructure/persistence/InMemoryItineraryRepository.js", "backend/src/infrastructure/persistence/InMemoryBookingRepository.js") "feat(infra): in-memory user, itinerary, booking repos"
$n += Commit @("backend/src/infrastructure/persistence/InMemoryBlogRepository.js", "backend/src/infrastructure/persistence/InMemoryGuideRepository.js", "backend/src/infrastructure/persistence/InMemoryContactRepository.js", "backend/src/infrastructure/persistence/InMemoryPackageRepository.js") "feat(infra): in-memory blog, guide, contact, package repos"
$n += Commit @("backend/src/infrastructure/logging/InMemoryAuditLogger.js", "backend/src/infrastructure/logging/MongoAuditLogger.js") "feat(infra): audit loggers"
$n += Commit @("backend/src/infrastructure/security/Argon2PasswordHasher.js", "backend/src/infrastructure/security/AesGcmEncryption.js", "backend/src/infrastructure/security/SpeakeasyMfaService.js") "feat(infra): hasher, encryption, MFA"
$n += Commit @("backend/src/infrastructure/security/InMemoryRateLimiter.js", "backend/src/infrastructure/security/InMemorySessionStore.js", "backend/src/infrastructure/security/InMemoryVerificationStore.js") "feat(infra): rate limiter, session, verification stores"
# 31-40 infra
$n += Commit @("backend/src/infrastructure/communication/ConsoleMailService.js") "feat(infra): console mail service"
$n += Commit @("backend/src/infrastructure/persistence/MongoUserRepository.js", "backend/src/infrastructure/persistence/MongoItineraryRepository.js", "backend/src/infrastructure/persistence/MongoBookingRepository.js") "feat(infra): Mongo user, itinerary, booking repos"
$n += Commit @("backend/src/infrastructure/persistence/MongoBlogRepository.js", "backend/src/infrastructure/persistence/MongoGuideRepository.js", "backend/src/infrastructure/persistence/MongoContactRepository.js", "backend/src/infrastructure/persistence/MongoPackageRepository.js") "feat(infra): Mongo blog, guide, contact, package repos"
$n += Commit @("backend/src/infrastructure/security/MongoSessionStore.js", "backend/src/infrastructure/security/MongoVerificationStore.js") "feat(infra): Mongo session and verification stores"
$n += Commit @("backend/src/index.js") "feat(api): Express API with auth and admin routes"
$n += Commit @("backend/test/email.test.js", "backend/test/role.test.js", "backend/test/password-policy.test.js") "test: email, role, password policy"
$n += Commit @("backend/test/price.test.js", "backend/test/price-rule.test.js", "backend/test/difficulty.test.js") "test: price, price rule, difficulty"
$n += Commit @("backend/test/session-store.test.js", "backend/test/verification-store.test.js", "backend/test/rate-limiter.test.js") "test: session, verification, rate limiter"
$n += Commit @("backend/test/audit-logger.test.js", "backend/test/aes-gcm.test.js", "backend/test/getPublicPackages.test.js") "test: audit, aes-gcm, getPublicPackages"
$n += Commit @("frontend/package.json", "frontend/package-lock.json", "frontend/vite.config.js") "chore: frontend package and Vite config"
# 41-50 frontend
$n += Commit @("frontend/index.html", "frontend/.env.example") "feat(frontend): index and env example"
$n += Commit @("frontend/src/main.jsx", "frontend/src/api.js", "frontend/src/styles.css") "feat(frontend): entry, API client, styles"
$n += Commit @("frontend/src/App.jsx") "feat(frontend): App with routes and auth"
$n += Commit @("frontend/src/admin/AdminLayout.jsx", "frontend/src/admin/Overview.jsx") "feat(frontend): admin layout and overview"
$n += Commit @("frontend/src/admin/BookingsAdmin.jsx", "frontend/src/admin/ContactsAdmin.jsx") "feat(frontend): bookings and contacts admin"
$n += Commit @("frontend/src/admin/ItinerariesAdmin.jsx", "frontend/src/admin/GuidesAdmin.jsx", "frontend/src/admin/BlogsAdmin.jsx") "feat(frontend): itineraries, guides, blogs admin"
$n += Commit @("frontend/src/images") "feat(frontend): images"
$n += Commit @("README.md", "COMMIT_PLAN.md", "SECURITY_TESTING.md") "docs: README, commit plan, security testing"
$n += Commit @("docs/AUTH_FLOW.md", "docs/ENVIRONMENT.md", "docs/MONGO_COMPASS.md", "docs/TOUR_EXPLORE_SECURITY_DOCUMENTATION.md") "docs: auth, environment, mongo, security doc"
$n += Commit @("free-port-4200.ps1", "run-backend.ps1", "run-frontend.ps1", "package-lock.json", "GIT_PUSH_INSTRUCTIONS.md") "chore: scripts and root lockfile"
# Any remaining
git add -A 2>$null
if (git status --short) { git commit -m "chore: remaining project files" | Out-Null; $n++ }

Write-Host "Created $n commits."
git branch -M main
Write-Host "Pushing to https://github.com/nirajan124/security ..."
git push -u origin main
Write-Host "Done. Repo: https://github.com/nirajan124/security"

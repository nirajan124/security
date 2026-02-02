# Push Tour Explore to GitHub with ~55 commits
# Run from: Sherpa-Mountain-Trek-main folder (or run script from that folder)
$ErrorActionPreference = "Stop"
$projectDir = if ($PSScriptRoot) { $PSScriptRoot } else { Get-Location }
Set-Location $projectDir

# Fresh repo: remove .git if present so we can re-run cleanly
if (Test-Path .git) {
  try { Remove-Item -Recurse -Force .git -ErrorAction Stop } catch { Write-Host "Could not remove .git (close other git tools). Continuing anyway." }
}
if (-not (Test-Path .git)) {
  git init
  git config user.email "nirajan124@users.noreply.github.com"
  git config user.name "nirajan124"
  git remote add origin https://github.com/nirajan124/security.git
} else {
  git config user.email "nirajan124@users.noreply.github.com"
  git config user.name "nirajan124"
  git reset 2>$null
}

$commits = @(
  @{ path = ".gitignore"; msg = "chore: add gitignore and editorconfig" },
  @{ path = ".editorconfig"; msg = "chore: editorconfig" },
  @{ path = "backend/package.json"; msg = "chore: init backend package metadata" },
  @{ path = "backend/package-lock.json"; msg = "chore: lock backend dependencies" },
  @{ path = "backend/.env.example"; msg = "chore: backend env example" },
  @{ path = "backend/server.js"; msg = "chore: backend entrypoint with dotenv" },
  @{ path = "backend/src/config/security.js"; msg = "feat(config): security and session config" },
  @{ path = "backend/src/config/mongo.js"; msg = "feat(config): mongo connection" },
  @{ path = "backend/src/domain/value-objects/Email.js"; msg = "feat(domain): email value object" },
  @{ path = "backend/src/domain/value-objects/Role.js"; msg = "feat(domain): role value object" },
  @{ path = "backend/src/domain/value-objects/PasswordPolicy.js"; msg = "feat(domain): password policy" },
  @{ path = "backend/src/domain/value-objects/Price.js"; msg = "feat(domain): price value object" },
  @{ path = "backend/src/domain/value-objects/PriceRule.js"; msg = "feat(domain): price rule with tiers" },
  @{ path = "backend/src/domain/value-objects/Difficulty.js"; msg = "feat(domain): difficulty value object" },
  @{ path = "backend/src/domain/entities/User.js"; msg = "feat(domain): user entity" },
  @{ path = "backend/src/domain/entities/Itinerary.js"; msg = "feat(domain): itinerary entity" },
  @{ path = "backend/src/domain/entities/Guide.js"; msg = "feat(domain): guide entity" },
  @{ path = "backend/src/domain/entities/Booking.js"; msg = "feat(domain): booking entity" },
  @{ path = "backend/src/domain/entities/Blog.js"; msg = "feat(domain): blog entity" },
  @{ path = "backend/src/domain/entities/AuditLog.js"; msg = "feat(domain): audit log entity" },
  @{ path = "backend/src/domain/entities/ContactMessage.js"; msg = "feat(domain): contact message entity" },
  @{ path = "backend/src/domain/entities/Package.js"; msg = "feat(domain): package entity" },
  @{ path = "backend/src/application/ports/UserRepository.js"; msg = "feat(ports): user repository port" },
  @{ path = "backend/src/application/ports/ItineraryRepository.js"; msg = "feat(ports): itinerary repository port" },
  @{ path = "backend/src/application/ports/BookingRepository.js"; msg = "feat(ports): booking repository port" },
  @{ path = "backend/src/application/ports/BlogRepository.js"; msg = "feat(ports): blog repository port" },
  @{ path = "backend/src/application/ports/GuideRepository.js"; msg = "feat(ports): guide repository port" },
  @{ path = "backend/src/application/ports/AuditLogger.js"; msg = "feat(ports): audit logger port" },
  @{ path = "backend/src/application/ports/PasswordHasher.js"; msg = "feat(ports): password hasher port" },
  @{ path = "backend/src/application/ports/EncryptionService.js"; msg = "feat(ports): encryption service port" },
  @{ path = "backend/src/application/ports/MfaService.js"; msg = "feat(ports): MFA service port" },
  @{ path = "backend/src/application/ports/MailService.js"; msg = "feat(ports): mail service port" },
  @{ path = "backend/src/application/ports/SessionStore.js"; msg = "feat(ports): session store port" },
  @{ path = "backend/src/application/ports/VerificationStore.js"; msg = "feat(ports): verification store port" },
  @{ path = "backend/src/application/ports/RateLimiter.js"; msg = "feat(ports): rate limiter port" },
  @{ path = "backend/src/application/ports/PackageRepository.js"; msg = "feat(ports): package repository port" },
  @{ path = "backend/src/application/use-cases/RegisterUser.js"; msg = "feat(usecase): register user with MFA" },
  @{ path = "backend/src/application/use-cases/LoginUser.js"; msg = "feat(usecase): login with rate limit and lockout" },
  @{ path = "backend/src/application/use-cases/VerifyMfa.js"; msg = "feat(usecase): MFA verification and session" },
  @{ path = "backend/src/application/use-cases/VerifyEmail.js"; msg = "feat(usecase): email verification" },
  @{ path = "backend/src/application/use-cases/UpdateProfile.js"; msg = "feat(usecase): update profile" },
  @{ path = "backend/src/application/use-cases/BookTrip.js"; msg = "feat(usecase): book trip" },
  @{ path = "backend/src/application/use-cases/GetPublicPackages.js"; msg = "feat(usecase): get public packages" },
  @{ path = "backend/src/application/use-cases/AdminCreateItinerary.js"; msg = "feat(usecase): admin create itinerary" },
  @{ path = "backend/src/application/use-cases/AdminCreateBlog.js"; msg = "feat(usecase): admin create blog" },
  @{ path = "backend/src/application/use-cases/AdminCreateGuide.js"; msg = "feat(usecase): admin create guide" },
  @{ path = "backend/src/application/use-cases/AdminDeleteItinerary.js"; msg = "feat(usecase): admin delete itinerary" },
  @{ path = "backend/src/application/use-cases/AdminDeleteBlog.js"; msg = "feat(usecase): admin delete blog" },
  @{ path = "backend/src/application/use-cases/AdminDeleteGuide.js"; msg = "feat(usecase): admin delete guide" },
  @{ path = "backend/src/application/use-cases/RequestPasswordReset.js"; msg = "feat(usecase): request password reset" },
  @{ path = "backend/src/application/use-cases/ResetPassword.js"; msg = "feat(usecase): reset password" },
  @{ path = "backend/src/infrastructure/persistence/InMemoryUserRepository.js"; msg = "feat(infra): in-memory user repository" },
  @{ path = "backend/src/infrastructure/persistence/InMemoryItineraryRepository.js"; msg = "feat(infra): in-memory itinerary repository" },
  @{ path = "backend/src/infrastructure/persistence/InMemoryBookingRepository.js"; msg = "feat(infra): in-memory booking repository" },
  @{ path = "backend/src/infrastructure/persistence/InMemoryBlogRepository.js"; msg = "feat(infra): in-memory blog repository" },
  @{ path = "backend/src/infrastructure/persistence/InMemoryGuideRepository.js"; msg = "feat(infra): in-memory guide repository" },
  @{ path = "backend/src/infrastructure/persistence/InMemoryContactRepository.js"; msg = "feat(infra): in-memory contact repository" },
  @{ path = "backend/src/infrastructure/persistence/InMemoryPackageRepository.js"; msg = "feat(infra): in-memory package repository" },
  @{ path = "backend/src/infrastructure/logging/InMemoryAuditLogger.js"; msg = "feat(infra): in-memory audit logger" },
  @{ path = "backend/src/infrastructure/security/Argon2PasswordHasher.js"; msg = "feat(infra): password hasher" },
  @{ path = "backend/src/infrastructure/security/AesGcmEncryption.js"; msg = "feat(infra): AES-GCM encryption" },
  @{ path = "backend/src/infrastructure/security/SpeakeasyMfaService.js"; msg = "feat(infra): TOTP MFA service" },
  @{ path = "backend/src/infrastructure/security/InMemoryRateLimiter.js"; msg = "feat(infra): rate limiter" },
  @{ path = "backend/src/infrastructure/security/InMemorySessionStore.js"; msg = "feat(infra): in-memory session store" },
  @{ path = "backend/src/infrastructure/security/InMemoryVerificationStore.js"; msg = "feat(infra): in-memory verification store" },
  @{ path = "backend/src/infrastructure/communication/ConsoleMailService.js"; msg = "feat(infra): console mail service" },
  @{ path = "backend/src/infrastructure/persistence/MongoUserRepository.js"; msg = "feat(infra): Mongo user repository" },
  @{ path = "backend/src/infrastructure/persistence/MongoItineraryRepository.js"; msg = "feat(infra): Mongo itinerary repository" },
  @{ path = "backend/src/infrastructure/persistence/MongoBookingRepository.js"; msg = "feat(infra): Mongo booking repository" },
  @{ path = "backend/src/infrastructure/persistence/MongoBlogRepository.js"; msg = "feat(infra): Mongo blog repository" },
  @{ path = "backend/src/infrastructure/persistence/MongoGuideRepository.js"; msg = "feat(infra): Mongo guide repository" },
  @{ path = "backend/src/infrastructure/persistence/MongoContactRepository.js"; msg = "feat(infra): Mongo contact repository" },
  @{ path = "backend/src/infrastructure/persistence/MongoPackageRepository.js"; msg = "feat(infra): Mongo package repository" },
  @{ path = "backend/src/infrastructure/logging/MongoAuditLogger.js"; msg = "feat(infra): Mongo audit logger" },
  @{ path = "backend/src/infrastructure/security/MongoSessionStore.js"; msg = "feat(infra): Mongo session store" },
  @{ path = "backend/src/infrastructure/security/MongoVerificationStore.js"; msg = "feat(infra): Mongo verification store" },
  @{ path = "backend/src/index.js"; msg = "feat(api): Express API with auth and admin routes" },
  @{ path = "backend/test/email.test.js"; msg = "test: email value object" },
  @{ path = "backend/test/role.test.js"; msg = "test: role value object" },
  @{ path = "backend/test/password-policy.test.js"; msg = "test: password policy" },
  @{ path = "backend/test/price.test.js"; msg = "test: price and price rule" },
  @{ path = "backend/test/difficulty.test.js"; msg = "test: difficulty" },
  @{ path = "backend/test/session-store.test.js"; msg = "test: session store" },
  @{ path = "backend/test/verification-store.test.js"; msg = "test: verification store" },
  @{ path = "backend/test/rate-limiter.test.js"; msg = "test: rate limiter" },
  @{ path = "backend/test/audit-logger.test.js"; msg = "test: audit logger" },
  @{ path = "backend/test/aes-gcm.test.js"; msg = "test: AES-GCM encryption" },
  @{ path = "backend/test/getPublicPackages.test.js"; msg = "test: get public packages" },
  @{ path = "frontend/package.json"; msg = "chore: frontend package with React and Vite" },
  @{ path = "frontend/package-lock.json"; msg = "chore: frontend lockfile" },
  @{ path = "frontend/vite.config.js"; msg = "chore: Vite config with API proxy" },
  @{ path = "frontend/index.html"; msg = "feat(frontend): index HTML" },
  @{ path = "frontend/.env.example"; msg = "chore: frontend env example" },
  @{ path = "frontend/src/main.jsx"; msg = "feat(frontend): React entry" },
  @{ path = "frontend/src/api.js"; msg = "feat(frontend): API client with CSRF" },
  @{ path = "frontend/src/styles.css"; msg = "feat(frontend): global styles" },
  @{ path = "frontend/src/App.jsx"; msg = "feat(frontend): App with routes and auth" },
  @{ path = "frontend/src/admin/AdminLayout.jsx"; msg = "feat(frontend): admin layout" },
  @{ path = "frontend/src/admin/Overview.jsx"; msg = "feat(frontend): admin overview" },
  @{ path = "frontend/src/admin/BookingsAdmin.jsx"; msg = "feat(frontend): bookings admin" },
  @{ path = "frontend/src/admin/ContactsAdmin.jsx"; msg = "feat(frontend): contacts admin" },
  @{ path = "frontend/src/admin/ItinerariesAdmin.jsx"; msg = "feat(frontend): itineraries admin" },
  @{ path = "frontend/src/admin/GuidesAdmin.jsx"; msg = "feat(frontend): guides admin" },
  @{ path = "frontend/src/admin/BlogsAdmin.jsx"; msg = "feat(frontend): blogs admin" },
  @{ path = "README.md"; msg = "docs: README and run instructions" },
  @{ path = "COMMIT_PLAN.md"; msg = "docs: commit plan" },
  @{ path = "SECURITY_TESTING.md"; msg = "docs: security testing notes" },
  @{ path = "docs/AUTH_FLOW.md"; msg = "docs: auth flow" },
  @{ path = "docs/ENVIRONMENT.md"; msg = "docs: environment variables" },
  @{ path = "docs/MONGO_COMPASS.md"; msg = "docs: MongoDB Compass" },
  @{ path = "docs/TOUR_EXPLORE_SECURITY_DOCUMENTATION.md"; msg = "docs: Tour Explore security documentation" },
  @{ path = "free-port-4200.ps1"; msg = "chore: free port script" },
  @{ path = "run-backend.ps1"; msg = "chore: run backend script" },
  @{ path = "run-frontend.ps1"; msg = "chore: run frontend script" },
  @{ path = "package-lock.json"; msg = "chore: root lockfile" }
)

$count = 0
foreach ($c in $commits) {
  $p = $c.path
  if (Test-Path $p) {
    git add $p
    $status = git status --short
    if ($status) {
      git commit -m $c.msg
      $count++
    }
  }
}

# Add any remaining untracked files in one commit
git add -A
$status = git status --short
if ($status) {
  git commit -m "chore: remaining project files"
  $count++
}

Write-Host "Total commits: $count"
Write-Host "Pushing to origin main..."
git branch -M main
git push -u origin main --force

# Push Tour Explore to https://github.com/nirajan124/security

Run these commands **in PowerShell** from this folder (`Sherpa-Mountain-Trek-main`).

## 1. One-time: set your Git identity (if not set)

```powershell
git config --global user.email "nirajan124@users.noreply.github.com"
git config --global user.name "nirajan124"
```

(Use your real GitHub email if you prefer.)

## 2. Init, add remote, and push with ~55 commits

```powershell
cd "c:\Users\niraj\OneDrive\Desktop\Tour Explor\Sherpa-Mountain-Trek-main"
powershell -ExecutionPolicy Bypass -File .\push-with-55-commits.ps1
```

If the script fails (e.g. "not a git repository"), do a **fresh start**:

```powershell
cd "c:\Users\niraj\OneDrive\Desktop\Tour Explor\Sherpa-Mountain-Trek-main"
if (Test-Path .git) { Remove-Item -Recurse -Force .git }
git init
git config user.email "nirajan124@users.noreply.github.com"
git config user.name "nirajan124"
git remote add origin https://github.com/nirajan124/security.git
git add .
git status
git commit -m "feat: Tour Explore - secure tour booking with MFA and admin panel"
git branch -M main
git push -u origin main
```

That gives you **1 commit**. To get **~55 commits**, run the script after the fresh init:

```powershell
# After: git init, config, remote add (above)
powershell -ExecutionPolicy Bypass -File .\push-with-55-commits.ps1
```

(But remove the "git add ." and "git commit" and "git push" from the manual steps when using the script.)

## 3. If push asks for login

- Use a **Personal Access Token** as password (GitHub → Settings → Developer settings → Personal access tokens).
- Or use **GitHub CLI**: `gh auth login`, then `git push`.

Repo: **https://github.com/nirajan124/security**

# Push 55 commits to https://github.com/nirajan124/security

**Your project already has 55 commits** in the `tour` folder. Push them from your PC.

## 1. Open PowerShell and go to the project

```powershell
cd "c:\Users\niraj\OneDrive\Desktop\Tour Explor\tour"
```

## 2. If you see "Failed to connect to 127.0.0.1 port 9"

Git is using a proxy. Turn it off for this push:

```powershell
$env:HTTP_PROXY = ""
$env:HTTPS_PROXY = ""
git config --global --unset http.proxy 2>$null
git config --global --unset https.proxy 2>$null
```

## 3. Push to GitHub

```powershell
git branch -M main
git push -u origin main
```

When asked for **username**: `nirajan124`  
When asked for **password**: use a **Personal Access Token** (not your GitHub password).

- Create a token: https://github.com/settings/tokens → Generate new token (classic) → enable `repo` → copy the token and paste it as the password.

## 4. Check the repo

After a successful push, open: **https://github.com/nirajan124/security**  
You should see **55 commits** and all project files.

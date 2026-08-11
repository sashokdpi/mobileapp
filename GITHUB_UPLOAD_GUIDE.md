# GitHub Upload Guide for Robot GUI Mobile App

## Method 1: Using GitHub Website (Easiest - No Git Required)

### Step 1: Create GitHub Account
1. Go to https://github.com
2. Click "Sign up" if you don't have an account
3. Follow the registration process

### Step 2: Create New Repository
1. Log in to GitHub
2. Click the **+** icon in the top-right corner
3. Select **"New repository"**
4. Fill in repository details:
   - **Repository name**: `robot-gui-mobile` (or your preferred name)
   - **Description**: `Mobile app for Robot GUI - React Native/Expo`
   - **Public/Private**: Choose based on your needs
   - **Initialize with README**: Uncheck this (we'll upload existing files)
5. Click **"Create repository"**

### Step 3: Upload Files via GitHub Website
1. On the repository page, click **"uploading an existing file"** link
   - Or click the **"Add file"** button → **"Upload files"**
2. Drag and drop the entire `mobile-app` folder contents
3. Or click **"choose your files"** and select all files
4. Add a commit message: "Initial commit - Robot GUI Mobile App"
5. Click **"Commit changes"**

**Note:** This method is simple but has limitations:
- File size limits (individual files < 25MB)
- Not ideal for large projects
- Doesn't track version history well

---

## Method 2: Using Git Command Line (Recommended)

### Step 1: Install Git (if not already installed)
- Download from: https://git-scm.com/downloads
- Install with default settings
- Verify installation:
```bash
git --version
```

### Step 2: Configure Git
```bash
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

### Step 3: Create GitHub Repository
1. Go to https://github.com
2. Log in to your account
3. Click **+** → **"New repository"**
4. Fill in:
   - **Repository name**: `robot-gui-mobile`
   - **Description**: `Mobile app for Robot GUI - React Native/Expo`
   - **Public/Private**: As needed
   - **Initialize with README**: Uncheck
5. Click **"Create repository"**

### Step 4: Initialize Git in Project Folder
```bash
cd C:\Users\a205\Downloads\Robot-GUI-main\mobile-app
git init
```

### Step 5: Add Files to Git
```bash
git add .
```

### Step 6: Create First Commit
```bash
git commit -m "Initial commit - Robot GUI Mobile App"
```

### Step 7: Connect to GitHub Repository
```bash
git remote add origin https://github.com/YOUR_USERNAME/robot-gui-mobile.git
```
Replace `YOUR_USERNAME` with your GitHub username and `robot-gui-mobile` with your repository name.

### Step 8: Push to GitHub
```bash
git branch -M main
git push -u origin main
```

You'll be prompted to enter your GitHub username and password/token.

### Step 9: Authentication (GitHub Personal Access Token)
If you get authentication errors:

1. Go to GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Click **"Generate new token"** → **"Generate new token (classic)"**
3. Give it a name (e.g., "Git Upload")
4. Select scopes: **repo** (full control of private repositories)
5. Click **"Generate token"**
6. Copy the token (you won't see it again)
7. Use this token as your password when prompted

---

## Method 3: Using GitHub Desktop (GUI Application)

### Step 1: Install GitHub Desktop
- Download from: https://desktop.github.com/
- Install and sign in with your GitHub account

### Step 2: Create Repository on GitHub
1. Go to GitHub website
2. Create a new repository (as in Method 2, Step 3)
3. Copy the repository URL

### Step 3: Add Existing Local Repository
1. Open GitHub Desktop
2. Click **"File"** → **"Add Local Repository"**
3. Browse to: `C:\Users\a205\Downloads\Robot-GUI-main\mobile-app`
4. Click **"Add Repository"**

### Step 4: Publish to GitHub
1. In GitHub Desktop, click **"Publish repository"**
2. Enter repository name and description
3. Choose visibility (Public/Private)
4. Click **"Publish repository"**

---

## Recommended Approach: Upload Parent Directory

Instead of uploading just the `mobile-app` folder, consider uploading the entire `Robot-GUI-main` directory:

### Structure:
```
Robot-GUI-main/
├── Robot-GUI-main/          # Original ROS GUI
│   ├── gui.py
│   ├── nav2.py
│   ├── barcode.py
│   └── README_MODULES.md
└── mobile-app/              # Mobile app
    ├── app/
    ├── package.json
    ├── bridge-server.py
    └── README.md
```

### Steps for Full Upload:
```bash
cd C:\Users\a205\Downloads\Robot-GUI-main
git init
git add .
git commit -m "Initial commit - Robot GUI with Mobile App"
git remote add origin https://github.com/YOUR_USERNAME/robot-gui.git
git branch -M main
git push -u origin main
```

---

## Important Files to Exclude (.gitignore)

Create a `.gitignore` file to exclude unnecessary files:

```bash
cd C:\Users\a205\Downloads\Robot-GUI-main\mobile-app
```

Create `.gitignore` file with:
```
# Dependencies
node_modules/
.expo/
.expo-shared/
dist/
web-build/

# Native
*.orig.*
*.jks
*.p8
*.p12
*.key
*.mobileprovision
*.pem

# Metro
.metro-health-check*

# Debug
npm-debug.*
yarn-debug.*
yarn-error.*

# Environment
.env
.env.local
.env.*.local

# IDE
.vscode/
.idea/
*.swp
*.swo
*~

# OS
.DS_Store
Thumbs.db

# Python
__pycache__/
*.py[cod]
*$py.class
*.so
.Python
env/
venv/
ENV/
```

---

## Quick Commands Reference

### For Mobile App Only:
```bash
cd C:\Users\a205\Downloads\Robot-GUI-main\mobile-app
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/robot-gui-mobile.git
git branch -M main
git push -u origin main
```

### For Entire Project:
```bash
cd C:\Users\a205\Downloads\Robot-GUI-main
git init
git add .
git commit -m "Initial commit - Robot GUI with Mobile App"
git remote add origin https://github.com/YOUR_USERNAME/robot-gui.git
git branch -M main
git push -u origin main
```

---

## After Upload

### Clone on New Laptop:
```bash
git clone https://github.com/YOUR_USERNAME/robot-gui-mobile.git
cd robot-gui-mobile/mobile-app
npm install
```

### Update Repository (Push Changes):
```bash
git add .
git commit -m "Your commit message"
git push
```

### Pull Latest Changes:
```bash
git pull
```

---

## Troubleshooting

### Issue: "fatal: remote origin already exists"
**Solution:**
```bash
git remote remove origin
git remote add origin https://github.com/YOUR_USERNAME/robot-gui-mobile.git
```

### Issue: "Authentication failed"
**Solution:**
- Use GitHub Personal Access Token instead of password
- Generate token at: GitHub Settings → Developer settings → Personal access tokens

### Issue: "Files too large"
**Solution:**
- Use Git LFS (Large File Storage) for large files
- Or exclude large files in .gitignore

### Issue: "Permission denied"
**Solution:**
- Ensure you have write access to the repository
- Check repository visibility settings

---

## Best Practices

1. **Use meaningful commit messages**
2. **Create .gitignore** to exclude unnecessary files
3. **Use branches** for feature development
4. **Write README.md** to document your project
5. **Use GitHub Issues** for bug tracking
6. **Enable GitHub Actions** for CI/CD (optional)

---

## Next Steps After Upload

1. **Share repository URL** with team members
2. **Set up branch protection** (optional)
3. **Enable GitHub Pages** (optional, for documentation)
4. **Add collaborators** (if working in a team)
5. **Create releases** for version management

---

## Summary

**Easiest Method:** GitHub Website (drag and drop)
**Recommended Method:** Git Command Line
**Best for Teams:** GitHub Desktop

Choose the method that best fits your comfort level and needs. The Git command line method provides the most control and is recommended for long-term project management.

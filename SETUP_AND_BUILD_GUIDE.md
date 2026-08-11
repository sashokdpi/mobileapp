# Complete Setup and APK Build Guide for New Laptop

## Step 1: Prepare the New Laptop

### Required Software Installations

#### 1. Install Node.js (LTS Version)
- Download from: https://nodejs.org/
- Install the LTS version (recommended: 18.x or 20.x)
- Verify installation:
```bash
node --version
npm --version
```

#### 2. Install Python 3.10+
- Download from: https://www.python.org/downloads/
- During installation, check "Add Python to PATH"
- Verify installation:
```bash
python --version
```

#### 3. Install Git (Optional but Recommended)
- Download from: https://git-scm.com/downloads
- Verify installation:
```bash
git --version
```

#### 4. Install Android Studio (Required for APK Build)
- Download from: https://developer.android.com/studio
- Install with default settings
- During installation, accept SDK installation prompts
- Install Android SDK (API Level 33 or higher)
- Set up Android SDK location (note this path for later)
- Verify installation by opening Android Studio

#### 5. Install Java JDK (Android Studio includes this)
- Usually installed with Android Studio
- Verify:
```bash
java -version
```

---

## Step 2: Transfer the Code to New Laptop

### Option A: Using USB/External Drive
1. Copy the entire `mobile-app` folder from current laptop
2. Transfer to new laptop via USB drive
3. Extract to desired location (e.g., `C:\Users\YourName\Robot-GUI-main\mobile-app`)

### Option B: Using Git (Recommended)
1. Push code to GitHub/GitLab from current laptop
2. Clone on new laptop:
```bash
git clone <your-repository-url>
cd Robot-GUI-main/mobile-app
```

### Option C: Using Cloud Storage
1. Upload `mobile-app` folder to Google Drive/Dropbox
2. Download on new laptop
3. Extract to desired location

---

## Step 3: Set Up the Project on New Laptop

### 1. Navigate to Project Directory
```bash
cd C:\Users\YourName\Robot-GUI-main\mobile-app
```

### 2. Install Node.js Dependencies
```bash
npm install
```

This will install all packages listed in `package.json`

### 3. Install Python Dependencies
```bash
pip install websockets
```

### 4. Verify Installation
```bash
npm list --depth=0
```

---

## Step 4: Configure Environment Variables (Optional)

If you want to set environment variables instead of hardcoding URLs:

### Create `.env` file in project root:
```env
ROBOT_IP=192.168.1.100
ROBOT_PORT=8080
WS_PORT=8765
```

### Update `app/index.tsx` to use environment variables:
```typescript
const [cameraUrl] = useState(`http://${process.env.ROBOT_IP || 'localhost'}:8080/camera.mjpg`);
const [wsUrl] = useState(`ws://${process.env.ROBOT_IP || 'localhost'}:8765`);
```

---

## Step 5: Test the Setup

### 1. Start Bridge Server
```bash
python bridge-server.py
```

### 2. Start Expo Development Server (New Terminal)
```bash
npx expo start
```

### 3. Test with Expo Go
- Install Expo Go on Android phone
- Connect to same WiFi
- Scan QR code
- Verify app loads correctly

---

## Step 6: Build APK File

### Option A: Using EAS Build (Easiest - Cloud Build)

#### 1. Install EAS CLI
```bash
npm install -g eas-cli
```

#### 2. Login to Expo
```bash
eas login
```
- You'll need to create an Expo account (free) at https://expo.dev
- Enter your credentials when prompted

#### 3. Configure EAS
```bash
eas build:configure
```
- This will create/update `eas.json` file
- Accept default settings

#### 4. Build APK
```bash
eas build -p android --profile preview
```

#### 5. Monitor Build
- The build will be uploaded to Expo servers
- You'll receive a link to monitor progress
- Build typically takes 10-20 minutes

#### 6. Download APK
- Once complete, you'll receive an email with download link
- Or check the build status at https://expo.dev
- Download the `.apk` file

#### 7. Test APK
- Transfer APK to Android device
- Enable "Unknown Sources" in Android settings
- Install APK
- Test all features

---

### Option B: Local Build with Android Studio (Advanced)

#### 1. Pre-build Setup
```bash
npx expo prebuild
```
This generates native Android project files

#### 2. Navigate to Android Project
```bash
cd android
```

#### 3. Build APK with Gradle
```bash
./gradlew assembleRelease
```
Or on Windows:
```bash
gradlew.bat assembleRelease
```

#### 4. Locate APK
- APK will be in: `android/app/build/outputs/apk/release/app-release.apk`

#### 5. Sign APK (Required for Distribution)
- You need to create a keystore file
- Configure signing in `android/app/build.gradle`
- Rebuild with signing configuration

---

## Step 7: Configure App for Production

### Update Robot IP Address
Before building, update `app/index.tsx` with your actual robot IP:

```typescript
const [cameraUrl] = useState('http://192.168.1.100:8080/camera.mjpg');
const [wsUrl] = useState('ws://192.168.1.100:8765');
```

Replace `192.168.1.100` with your robot's actual IP address.

---

## Step 8: Distribute APK to End Users

### Methods to Distribute:

#### 1. Direct File Transfer
- Send APK file via email, WhatsApp, etc.
- Users enable "Unknown Sources" and install

#### 2. Cloud Storage
- Upload APK to Google Drive/Dropbox
- Share download link with users

#### 3. Website Hosting
- Host APK on your website
- Users download and install

#### 4. Google Play Store (Production)
- Requires developer account ($25 one-time fee)
- Submit app for review
- Available to all Android users

---

## Troubleshooting Common Issues

### Issue: "npm install fails"
**Solution:**
- Clear npm cache: `npm cache clean --force`
- Delete node_modules folder and package-lock.json
- Run `npm install` again

### Issue: "Python not found"
**Solution:**
- Ensure Python is added to PATH during installation
- Restart terminal after installation
- Verify with `python --version`

### Issue: "Android Studio not found"
**Solution:**
- Ensure Android Studio is properly installed
- Set ANDROID_HOME environment variable:
  ```
  ANDROID_HOME=C:\Users\YourName\AppData\Local\Android\Sdk
  ```
- Add to PATH: `%ANDROID_HOME%\platform-tools;%ANDROID_HOME%\tools`

### Issue: "EAS build fails"
**Solution:**
- Ensure you're logged in: `eas login`
- Check Expo account status
- Verify `eas.json` configuration
- Check build logs for specific errors

### Issue: "APK won't install"
**Solution:**
- Enable "Unknown Sources" in Android settings
- Ensure APK is not corrupted (re-download)
- Check Android version compatibility

### Issue: "App crashes on startup"
**Solution:**
- Check if robot IP is correct
- Ensure bridge server is running
- Verify network connectivity
- Check app logs in Android Studio Logcat

---

## Quick Reference Commands

### Setup Commands
```bash
# Install dependencies
npm install
pip install websockets

# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Configure EAS
eas build:configure
```

### Build Commands
```bash
# Build APK with EAS (Cloud)
eas build -p android --profile preview

# Build APK locally (Advanced)
npx expo prebuild
cd android
./gradlew assembleRelease
```

### Test Commands
```bash
# Start development server
npx expo start

# Start bridge server
python bridge-server.py
```

---

## System Requirements Summary

### Minimum Requirements:
- Windows 10/11 or macOS
- 8GB RAM (16GB recommended)
- 20GB free disk space
- Node.js 18+
- Python 3.10+
- Android Studio with SDK

### Recommended:
- 16GB RAM
- 50GB free disk space
- SSD for faster builds
- Stable internet connection

---

## Next Steps After Setup

1. **Test the APK** on multiple Android devices
2. **Configure robot IP** in the app
3. **Set up bridge server** on robot/computer
4. **Distribute APK** to end users
5. **Monitor for issues** and provide support

---

## Support Resources

- Expo Documentation: https://docs.expo.dev
- React Native Docs: https://reactnative.dev
- Android Studio Help: https://developer.android.com/studio
- EAS Build Docs: https://docs.expo.dev/build/introduction

---

## Checklist for New Laptop Setup

- [ ] Install Node.js
- [ ] Install Python 3.10+
- [ ] Install Git (optional)
- [ ] Install Android Studio
- [ ] Transfer code to new laptop
- [ ] Run `npm install`
- [ ] Run `pip install websockets`
- [ ] Test with `npx expo start`
- [ ] Install EAS CLI: `npm install -g eas-cli`
- [ ] Login to Expo: `eas login`
- [ ] Configure EAS: `eas build:configure`
- [ ] Update robot IP in `app/index.tsx`
- [ ] Build APK: `eas build -p android --profile preview`
- [ ] Download and test APK
- [ ] Distribute to end users

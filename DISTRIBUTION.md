# Robot GUI Mobile App - Distribution Guide

## Options for Giving the App to End Users

### Option 1: Expo Go (Easiest - Recommended for Testing)
**Best for:** Quick testing, development, internal use

**Steps for End User:**
1. Install "Expo Go" from Google Play Store
2. Connect to the same WiFi network as the robot/computer
3. Open Expo Go and scan the QR code from the development server
4. The app loads automatically

**Pros:**
- No app installation needed
- Instant updates
- Works on any Android device
- No build process required

**Cons:**
- Requires development server running
- User needs to be on same network
- Requires Expo Go app installed

---

### Option 2: Standalone APK (Best for Production)
**Best for:** Production deployment, offline use, external users

**Requirements:**
- Android Studio installed
- Sufficient disk space (~5GB)
- Expo account (free)

**Build Steps:**

1. **Install EAS CLI:**
```bash
npm install -g eas-cli
```

2. **Configure EAS:**
```bash
eas build:configure
```

3. **Build APK:**
```bash
eas build -p android --profile preview
```

4. **Download APK:**
- The build will be uploaded to Expo servers
- You'll receive a download link via email
- Download the APK file

5. **Distribute APK:**
- Send the APK file to users
- Users install by enabling "Unknown Sources" in Android settings
- No development server needed after installation

**Pros:**
- Standalone app (no development server needed)
- Works offline
- Professional distribution
- Can be published to Play Store

**Cons:**
- Requires build process
- Need to rebuild for updates
- Requires Android Studio setup

---

### Option 3: Development Build (Alternative)
**Best for:** Testing without full build process

**Steps:**
1. Install EAS CLI
2. Run: `eas build -p android --profile development`
3. Install the development build APK
4. Users still need to connect to your development server

---

## Recommended Approach for Your Use Case

### For Internal Testing (Current Setup):
Use **Expo Go** - it's already set up and working.

### For End Users with Robot Access:
Use **Expo Go** with these steps:
1. User installs Expo Go
2. User connects to robot's WiFi network
3. User scans QR code or enters server URL
4. App loads and connects to robot

### For Production Deployment:
Build **standalone APK**:
1. Set up Android Studio and EAS CLI
2. Build APK with production configuration
3. Distribute APK to users
4. Users install and configure robot IP in app settings

---

## Current Status

Your app is ready for **Expo Go distribution**:
- ✅ Development server running
- ✅ Bridge server running
- ✅ App configured for testing
- ✅ All dependencies installed

To give to end users now:
1. Share the Expo Go instructions
2. Provide your development server URL/QR code
3. Ensure users can connect to your network

---

## Server Configuration for End Users

When distributing to end users, they need to know:

1. **Robot IP Address** - Replace `YOUR_ROBOT_IP` in `app/index.tsx` with actual robot IP
2. **Network Access** - Ensure they can reach the robot's network
3. **Bridge Server** - The bridge server must be running on the robot/computer

### To Configure for Specific Robot:

Edit `app/index.tsx`:
```typescript
const [cameraUrl] = useState('http://192.168.1.100:8080/camera.mjpg');  // Replace with robot IP
const [wsUrl] = useState('ws://192.168.1.100:8765');  // Replace with robot IP
```

Then rebuild the app or restart the development server.

---

## Quick Start for End Users (Expo Go Method)

### What End Users Need:
1. Android phone with Expo Go installed
2. Access to the same network as the robot
3. QR code or server URL from you

### Instructions to Send Users:
```
1. Install "Expo Go" from Google Play Store
2. Connect to the same WiFi as the robot
3. Open Expo Go app
4. Scan this QR code: [Your QR Code]
   OR enter this URL: exp://[your-computer-ip]:8081
5. The Robot GUI app will load automatically
```

---

## Next Steps

Choose your distribution method:

**For immediate testing:** Use Expo Go (already set up)

**For production:** Set up Android Studio and build APK

**For custom deployment:** Contact me for specific requirements

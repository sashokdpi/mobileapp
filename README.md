# Robot GUI Mobile App

A React Native mobile application (Android & iOS) that replicates the Robot-GUI web dashboard for controlling an autonomous delivery robot via ROS.

## Features

- **Live Camera Stream**: Real-time video feed from the robot's camera
- **Robot Status Monitoring**: Display robot position, navigation status, and workflow state
- **Object Detection**: View detected objects and their 3D positions
- **Workflow Control**: Complete delivery workflow with step-by-step guidance
- **Barcode Scanning**: Built-in barcode scanner for product verification
- **Billing Information**: Display product details and pricing
- **Real-time Updates**: WebSocket connection for live state synchronization
- **Emergency Controls**: Emergency stop, pause, and cancel functionality

## Architecture

The mobile app consists of three main components:

1. **React Native App** (Expo): The mobile application UI
2. **WebSocket Bridge Server**: Python server that bridges ROS and mobile clients
3. **ROS Backend**: Existing ROS system (gui.py, nav2.py, barcode.py)

```
Mobile App <--WebSocket--> Bridge Server <--ROS Topics--> Robot
```

## Prerequisites

### For Mobile App Development
- Node.js 18+ 
- npm or yarn
- Expo CLI: `npm install -g expo-cli`
- Android Studio (for Android development)
- Xcode (for iOS development, macOS only)

### For ROS Integration
- ROS 2 (Jazzy or Humble)
- Python 3.10+
- Existing Robot-GUI setup

## Installation

### 1. Clone and Setup Mobile App

```bash
cd mobile-app
npm install
```

### 2. Install Dependencies

```bash
# Install Python dependencies for bridge server
pip install -r requirements.txt
```

### 3. Configure Connection

Edit `app/index.tsx` to set your server URLs:

```typescript
const [cameraUrl] = useState('http://YOUR_ROBOT_IP:8080/camera.mjpg');
const [wsUrl] = useState('ws://YOUR_ROBOT_IP:8765');
```

Replace `YOUR_ROBOT_IP` with the actual IP address of your robot/computer running the ROS system.

## Running the Application

### Option 1: With ROS (Production Mode)

1. **Start the ROS GUI** (existing system):
```bash
cd Robot-GUI-main/Robot-GUI-main
source /opt/ros/jazzy/setup.bash
python3 gui.py
```

2. **Start the WebSocket Bridge Server**:
```bash
cd mobile-app
python3 bridge-server.py
```

The bridge server will:
- Subscribe to ROS topics
- Broadcast state updates to mobile clients via WebSocket
- Handle commands from mobile clients and forward to ROS

3. **Start the Mobile App**:
```bash
cd mobile-app
# For Android
npm run android

# For iOS (macOS only)
npm run ios

# For web testing
npm run web
```

### Option 2: Simulation Mode (Testing Without ROS)

The bridge server can run in simulation mode without ROS:

1. **Start the Bridge Server**:
```bash
cd mobile-app
python3 bridge-server.py
```

The server will run in simulation mode, generating mock data for testing.

2. **Start the Mobile App**:
```bash
npm run android  # or npm run ios
```

## Usage

### Connecting to the Robot

1. Ensure the bridge server is running on your robot/computer
2. Update the IP addresses in `app/index.tsx`
3. Launch the mobile app
4. The app will automatically connect to the WebSocket server

### Workflow Controls

The app provides the following controls:

- **START WORKFLOW**: Begin a new delivery workflow
- **PAUSE**: Pause the robot (maintains target lock)
- **CANCEL**: Cancel current operation and reset to IDLE
- **EMERGENCY STOP**: Immediately stop the robot
- **COMPLETE DELIVERY**: Mark delivery as complete

### Barcode Scanning

The app includes a built-in barcode scanner for product verification:

1. Navigate to the barcode scanning section
2. Point the camera at the product barcode
3. The app will automatically detect and decode the barcode
4. Product information will be displayed in the billing section

## Project Structure

```
mobile-app/
├── app/
│   ├── _layout.tsx          # App layout and navigation
│   ├── index.tsx            # Main dashboard screen
│   └── barcode-scan.tsx     # Barcode scanning screen
├── assets/                  # App assets (icons, splash screens)
├── bridge-server.py         # WebSocket bridge server
├── package.json             # Node.js dependencies
├── app.json                 # Expo configuration
├── babel.config.js          # Babel configuration
├── tsconfig.json            # TypeScript configuration
└── requirements.txt         # Python dependencies
```

## WebSocket Protocol

### Server → Client (State Updates)

The bridge server sends JSON state updates at 4Hz:

```json
{
  "workflowState": "IDLE",
  "navigationStatus": "WAITING",
  "robotX": 1.23,
  "robotY": 4.56,
  "robotYaw": 0.78,
  "selectedObject": "bottle",
  "targetLocked": false,
  "detections": {
    "bottle": {"score": 0.95, "box": [100, 100, 200, 200]}
  },
  "objects3D": {
    "bottle": {"x": 2.3, "y": 1.5, "z": 0.5, "depth": 3.2}
  },
  "barcodeValue": "",
  "productName": "",
  "productBrand": "",
  "productQuantity": "",
  "productPrice": null,
  "productStatus": "Waiting for barcode",
  "cameraOnline": true
}
```

### Client → Server (Commands)

The mobile app sends commands as JSON:

```json
{
  "command": "start_workflow"
}
```

Available commands:
- `start_workflow`
- `pause`
- `cancel`
- `emergency_stop`
- `complete_delivery`
- `navigate_to_object`
- `pickup`
- `navigate_to_customer`
- `select_object` (with `object` parameter)

## Building for Production

### Android APK

```bash
cd mobile-app
eas build --platform android
```

### iOS IPA (macOS only)

```bash
cd mobile-app
eas build --platform ios
```

## Troubleshooting

### Connection Issues

1. **Cannot connect to WebSocket**: 
   - Verify the bridge server is running
   - Check the IP address in `app/index.tsx`
   - Ensure firewall allows port 8765

2. **Camera stream not loading**:
   - Verify the ROS GUI is running on port 8080
   - Check the camera URL in `app/index.tsx`
   - Ensure the device can reach the robot's network

### ROS Integration

1. **ROS topics not updating**:
   - Verify ROS is properly sourced
   - Check that the bridge server has ROS_AVAILABLE = True
   - Ensure ROS topics are being published

2. **Commands not working**:
   - Check bridge server logs for received commands
   - Verify Nav2 action server is running
   - Check topic names match your ROS configuration

## Development

### Adding New Features

1. **UI Components**: Add new components in `app/` directory
2. **State Management**: Update shared state in `bridge-server.py`
3. **ROS Integration**: Add new subscriptions in the BridgeNode class

### Testing

Run in simulation mode to test without hardware:

```bash
python3 bridge-server.py  # Will run in simulation mode if ROS not available
npm run web              # Test in browser
```

## License

This project is part of the Robot-GUI system.

## Support

For issues related to:
- **Mobile App**: Check Expo documentation
- **ROS Integration**: Refer to the main Robot-GUI documentation
- **Bridge Server**: Review the bridge-server.py logs

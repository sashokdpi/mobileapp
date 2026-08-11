import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';
import { Camera } from 'expo-camera';

// Types matching the ROS data structure
interface RobotState {
  workflowState: string;
  navigationStatus: string;
  robotX: number | null;
  robotY: number | null;
  robotYaw: number | null;
  selectedObject: string | null;
  targetLocked: boolean;
  detections: Record<string, any>;
  objects3D: Record<string, any>;
  barcodeValue: string;
  productName: string;
  productBrand: string;
  productQuantity: string;
  productPrice: number | null;
  productStatus: string;
  cameraOnline: boolean;
}

const WORKFLOW_STEPS = [
  'Object Detection',
  'Object Selection',
  'Navigate to Object',
  'Manual Pickup',
  'Navigate to Customer',
  'Barcode Scan',
  'Billing',
  'Delivery Complete',
];

const WORKFLOW_STATES: Record<string, number> = {
  'IDLE': 0,
  'OBJECT_SELECTION': 1,
  'NAVIGATING_TO_OBJECT': 2,
  'MANUAL_PICKUP': 3,
  'NAVIGATING_TO_CUSTOMER': 4,
  'SCANNING_BARCODE': 5,
  'BILLING': 6,
  'DELIVERY_COMPLETE': 7,
  'ERROR': 0,
};

export default function Dashboard() {
  const [robotState, setRobotState] = useState<RobotState>({
    workflowState: 'IDLE',
    navigationStatus: 'WAITING',
    robotX: null,
    robotY: null,
    robotYaw: null,
    selectedObject: null,
    targetLocked: false,
    detections: {},
    objects3D: {},
    barcodeValue: '',
    productName: '',
    productBrand: '',
    productQuantity: '',
    productPrice: null,
    productStatus: 'Waiting for barcode',
    cameraOnline: false,
  });

  const [cameraUrl] = useState('http://YOUR_ROBOT_IP:8080/camera.mjpg');
  const [wsUrl] = useState('ws://YOUR_ROBOT_IP:8765');
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    // WebSocket connection for real-time updates
    const connectWebSocket = () => {
      try {
        wsRef.current = new WebSocket(wsUrl);
        
        wsRef.current.onopen = () => {
          console.log('WebSocket connected');
        };

        wsRef.current.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            setRobotState(prev => ({ ...prev, ...data }));
          } catch (e) {
            console.error('Error parsing WebSocket message:', e);
          }
        };

        wsRef.current.onerror = (error) => {
          console.error('WebSocket error:', error);
        };

        wsRef.current.onclose = () => {
          console.log('WebSocket closed, reconnecting...');
          setTimeout(connectWebSocket, 3000);
        };
      } catch (e) {
        console.error('WebSocket connection error:', e);
        setTimeout(connectWebSocket, 3000);
      }
    };

    connectWebSocket();

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [wsUrl]);

  const currentStep = WORKFLOW_STATES[robotState.workflowState] || 0;

  const sendCommand = (command: string, params?: any) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ command, ...params }));
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>🤖 Autonomous Delivery Robot</Text>
            <Text style={styles.headerSubtitle}>Delivery Dashboard</Text>
          </View>
          <View style={styles.statusIndicator}>
            <View style={[styles.statusDot, robotState.cameraOnline ? styles.online : styles.offline]} />
            <Text style={[styles.statusText, robotState.cameraOnline ? styles.onlineText : styles.offlineText]}>
              {robotState.cameraOnline ? 'ROS ONLINE' : 'ROS OFFLINE'}
            </Text>
          </View>
        </View>

        {/* Camera Stream */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>📷 LIVE CAMERA</Text>
            <Text style={[styles.cameraStatus, robotState.cameraOnline ? styles.onlineText : styles.offlineText]}>
              {robotState.cameraOnline ? '● ONLINE' : '● WAITING'}
            </Text>
          </View>
          <View style={styles.cameraContainer}>
            <WebView
              source={{ uri: cameraUrl }}
              style={styles.camera}
              scrollEnabled={false}
              javaScriptEnabled
              domStorageEnabled
              startInLoadingState
              renderLoading={() => (
                <View style={styles.cameraLoading}>
                  <ActivityIndicator size="large" color="#3b82f6" />
                  <Text style={styles.cameraLoadingText}>Connecting to camera...</Text>
                </View>
              )}
              onError={() => (
                <View style={styles.cameraError}>
                  <Text style={styles.cameraErrorText}>Camera unavailable</Text>
                </View>
              )}
            />
          </View>
        </View>

        {/* Robot Status */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🤖 ROBOT STATUS</Text>
          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Navigation:</Text>
            <Text style={styles.statusValue}>{robotState.navigationStatus}</Text>
          </View>
          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Robot Position:</Text>
            <Text style={styles.statusValue}>
              {robotState.robotX !== null && robotState.robotY !== null
                ? `X=${robotState.robotX.toFixed(2)} m, Y=${robotState.robotY.toFixed(2)} m`
                : '--'}
            </Text>
          </View>
          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Target:</Text>
            <Text style={styles.statusValue}>{robotState.selectedObject || '--'}</Text>
          </View>
          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Workflow:</Text>
            <Text style={styles.statusValue}>{robotState.workflowState}</Text>
          </View>
        </View>

        {/* Objects Detected */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🔎 OBJECTS DETECTED</Text>
          {Object.keys(robotState.detections).length > 0 ? (
            Object.keys(robotState.detections).map((name) => (
              <View key={name} style={styles.detectedObject}>
                <Text style={styles.detectedObjectName}>● {name}</Text>
              </View>
            ))
          ) : (
            <Text style={styles.noObjects}>No objects detected currently.</Text>
          )}
        </View>

        {/* Object Position */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>📍 OBJECT POSITION</Text>
          <Text style={styles.objectName}>
            Object: {robotState.selectedObject || '--'}
          </Text>
          <Text style={styles.objectFrame}>
            {robotState.targetLocked ? 'Target locked' : 'Object selected'}
          </Text>
          {robotState.selectedObject && robotState.objects3D[robotState.selectedObject] && (
            <View style={styles.positionGrid}>
              <View style={styles.positionItem}>
                <Text style={styles.positionLabel}>X:</Text>
                <Text style={styles.positionValue}>
                  {robotState.objects3D[robotState.selectedObject].x.toFixed(3)} m
                </Text>
              </View>
              <View style={styles.positionItem}>
                <Text style={styles.positionLabel}>Y:</Text>
                <Text style={styles.positionValue}>
                  {robotState.objects3D[robotState.selectedObject].y.toFixed(3)} m
                </Text>
              </View>
              <View style={styles.positionItem}>
                <Text style={styles.positionLabel}>Z:</Text>
                <Text style={styles.positionValue}>
                  {robotState.objects3D[robotState.selectedObject].z.toFixed(3)} m
                </Text>
              </View>
              <View style={styles.positionItem}>
                <Text style={styles.positionLabel}>Depth:</Text>
                <Text style={styles.positionValue}>
                  {robotState.objects3D[robotState.selectedObject].depth.toFixed(3)} m
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Workflow */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🔄 WORKFLOW</Text>
          <Text style={styles.workflowState}>State: {robotState.workflowState}</Text>
          {WORKFLOW_STEPS.map((step, index) => {
            let statusIcon = '○';
            let stepStyle = styles.workflowItem;
            
            if (index < currentStep) {
              statusIcon = '✓';
              stepStyle = styles.workflowComplete;
            } else if (index === currentStep) {
              statusIcon = '●';
              stepStyle = styles.workflowActive;
            }
            
            return (
              <View key={step} style={stepStyle}>
                <Text style={styles.workflowStepText}>{statusIcon} {step}</Text>
              </View>
            );
          })}
        </View>

        {/* Billing Information */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>💳 BILLING INFORMATION</Text>
          <Text style={styles.billingLabel}>Product:</Text>
          <Text style={styles.billingValue}>{robotState.productName || '--'}</Text>
          <Text style={styles.billingLabel}>Brand:</Text>
          <Text style={styles.billingValue}>{robotState.productBrand || '--'}</Text>
          <Text style={styles.billingLabel}>Quantity:</Text>
          <Text style={styles.billingValue}>{robotState.productQuantity || '--'}</Text>
          <Text style={styles.billingLabel}>Barcode:</Text>
          <Text style={styles.billingValue}>{robotState.barcodeValue || '--'}</Text>
          <Text style={styles.billingLabel}>Price:</Text>
          <Text style={styles.billingPrice}>
            {robotState.productPrice !== null ? `₹${robotState.productPrice.toFixed(2)}` : '--'}
          </Text>
          <Text style={styles.billingStatus}>{robotState.productStatus}</Text>
          <View style={styles.separator} />
          <Text style={styles.billingLabel}>Billing status</Text>
          <Text style={styles.billingState}>
            {['BILLING', 'DELIVERY_COMPLETE'].includes(robotState.workflowState)
              ? 'Billing verified — product ready for handover'
              : 'Not verified'}
          </Text>
        </View>

        {/* Control Buttons */}
        <View style={styles.card}>
          <View style={styles.buttonGrid}>
            <TouchableOpacity
              style={[styles.button, styles.startButton]}
              onPress={() => sendCommand('start_workflow')}
            >
              <Text style={styles.buttonText}>▶ START WORKFLOW</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.pauseButton]}
              onPress={() => sendCommand('pause')}
            >
              <Text style={styles.buttonText}>⏸ PAUSE</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={() => sendCommand('cancel')}
            >
              <Text style={styles.buttonText}>✕ CANCEL</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.stopButton]}
              onPress={() => sendCommand('emergency_stop')}
            >
              <Text style={styles.buttonText}>⏹ EMERGENCY STOP</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.completeButton]}
              onPress={() => sendCommand('complete_delivery')}
            >
              <Text style={styles.buttonText}>✓ COMPLETE DELIVERY</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#1e293b',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#e2e8f0',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#94a3b8',
    marginTop: 4,
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  online: {
    backgroundColor: '#22c55e',
  },
  offline: {
    backgroundColor: '#ef4444',
  },
  statusText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  onlineText: {
    color: '#22c55e',
  },
  offlineText: {
    color: '#ef4444',
  },
  card: {
    backgroundColor: '#1e293b',
    borderRadius: 14,
    padding: 18,
    margin: 16,
    marginTop: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 5,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#e2e8f0',
    marginBottom: 12,
  },
  cameraStatus: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  cameraContainer: {
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#020617',
    height: 240,
  },
  camera: {
    flex: 1,
  },
  cameraLoading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#020617',
  },
  cameraLoadingText: {
    color: '#94a3b8',
    marginTop: 8,
  },
  cameraError: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#020617',
  },
  cameraErrorText: {
    color: '#ef4444',
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  statusLabel: {
    color: '#94a3b8',
    fontSize: 14,
  },
  statusValue: {
    color: '#e2e8f0',
    fontSize: 14,
    fontWeight: '500',
  },
  detectedObject: {
    backgroundColor: '#0f172a',
    borderRadius: 8,
    padding: 8,
    marginBottom: 4,
  },
  detectedObjectName: {
    color: '#e2e8f0',
    fontWeight: 'bold',
  },
  noObjects: {
    color: '#94a3b8',
    fontStyle: 'italic',
  },
  objectName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#e2e8f0',
    marginBottom: 4,
  },
  objectFrame: {
    fontSize: 14,
    color: '#94a3b8',
    marginBottom: 12,
  },
  positionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  positionItem: {
    backgroundColor: '#0f172a',
    borderRadius: 10,
    padding: 10,
    minWidth: '45%',
  },
  positionLabel: {
    color: '#94a3b8',
    fontSize: 12,
  },
  positionValue: {
    color: '#e2e8f0',
    fontSize: 14,
    fontWeight: '500',
  },
  workflowState: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#93c5fd',
    marginBottom: 12,
  },
  workflowItem: {
    backgroundColor: '#334155',
    borderRadius: 8,
    padding: 9,
    marginBottom: 4,
  },
  workflowActive: {
    backgroundColor: '#2563eb',
    borderRadius: 8,
    padding: 9,
    marginBottom: 4,
  },
  workflowComplete: {
    backgroundColor: '#166534',
    borderRadius: 8,
    padding: 9,
    marginBottom: 4,
  },
  workflowStepText: {
    color: '#e2e8f0',
  },
  billingLabel: {
    color: '#94a3b8',
    fontSize: 14,
    marginTop: 8,
  },
  billingValue: {
    color: '#e2e8f0',
    fontSize: 16,
    fontWeight: '500',
  },
  billingPrice: {
    color: '#e2e8f0',
    fontSize: 20,
    fontWeight: 'bold',
  },
  billingStatus: {
    color: '#94a3b8',
    fontSize: 14,
    marginTop: 8,
  },
  separator: {
    height: 1,
    backgroundColor: '#334155',
    marginVertical: 12,
  },
  billingState: {
    color: '#94a3b8',
    fontSize: 14,
  },
  buttonGrid: {
    gap: 12,
  },
  button: {
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
  },
  startButton: {
    backgroundColor: '#22c55e',
  },
  pauseButton: {
    backgroundColor: '#f59e0b',
  },
  cancelButton: {
    backgroundColor: '#64748b',
  },
  stopButton: {
    backgroundColor: '#ef4444',
  },
  completeButton: {
    backgroundColor: '#22c55e',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

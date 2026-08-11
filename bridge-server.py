#!/usr/bin/env python3
"""
WebSocket Bridge Server for Robot GUI Mobile App
This server acts as a bridge between the React Native mobile app and the ROS backend.
It subscribes to ROS topics and broadcasts state updates via WebSocket to mobile clients.
"""

import asyncio
import websockets
import json
import threading
import time
import math

# ROS imports (only if ROS is available)
try:
    import rclpy
    from rclpy.node import Node
    from sensor_msgs.msg import Image
    from std_msgs.msg import String
    from geometry_msgs.msg import PoseWithCovarianceStamped
    from nav_msgs.msg import Odometry
    from interfaces.msg import ObjectsInfo, Objects3DInfo
    ROS_AVAILABLE = True
except ImportError:
    ROS_AVAILABLE = False
    print("ROS not available - running in simulation mode")

# Configuration
WEBSOCKET_PORT = 8765

# Shared state
shared_state = {
    'workflowState': 'IDLE',
    'navigationStatus': 'WAITING',
    'robotX': None,
    'robotY': None,
    'robotYaw': None,
    'selectedObject': None,
    'targetLocked': False,
    'detections': {},
    'objects3D': {},
    'barcodeValue': '',
    'productName': '',
    'productBrand': '',
    'productQuantity': '',
    'productPrice': None,
    'productStatus': 'Waiting for barcode',
    'cameraOnline': False,
    'navigationTarget': 'None',
    'navigationDistance': None,
}

connected_clients = set()
state_lock = threading.Lock()

# Only define BridgeNode if ROS is available
if ROS_AVAILABLE:
    class BridgeNode(Node):
        """ROS node that subscribes to robot topics and updates shared state."""
        
        def __init__(self):
            super().__init__('mobile_bridge_node')
            
            # Subscriptions
            self.create_subscription(Image, '/camera/camera/color/image_raw', self.image_cb, 10)
            self.create_subscription(ObjectsInfo, '/yolo_node/object_detect', self.yolo_cb, 10)
            self.create_subscription(Objects3DInfo, '/yolo_depth_node/objects_3d', self.objects3d_cb, 10)
            self.create_subscription(String, '/product/barcode', self.barcode_cb, 10)
            self.create_subscription(PoseWithCovarianceStamped, '/rtabmap/localization_pose', self.localization_cb, 10)
            self.create_subscription(Odometry, '/odom', self.odom_cb, 10)
            
            self.get_logger().info('Mobile Bridge ROS node started')

        def image_cb(self, msg):
            with state_lock:
                shared_state['cameraOnline'] = True

        def yolo_cb(self, msg):
            d = {}
            for o in msg.objects:
                d[str(o.class_name)] = {
                    'score': float(o.score),
                    'box': list(o.box),
                    'angle': float(o.angle),
                    'width': int(o.width),
                    'height': int(o.height)
                }
            with state_lock:
                shared_state['detections'] = d

        def objects3d_cb(self, msg):
            d = {}
            for o in msg.objects:
                p = o.position
                d[str(o.class_name)] = {
                    'score': float(o.score),
                    'x': float(p.x),
                    'y': float(p.y),
                    'z': float(p.z),
                    'depth': float(o.depth),
                    'frame_id': str(msg.header.frame_id),
                    'box': list(o.box)
                }
            with state_lock:
                shared_state['objects3D'] = d

        def barcode_cb(self, msg):
            # This would integrate with the barcode processor
            with state_lock:
                shared_state['barcodeValue'] = msg.data.strip()
                # Simulated product lookup
                if shared_state['barcodeValue'] == '8906017290064':
                    shared_state['productName'] = 'Bisleri Packaged Drinking Water'
                    shared_state['productBrand'] = 'Bisleri'
                    shared_state['productQuantity'] = '2 L × 1 bottle'
                    shared_state['productPrice'] = 30.0
                    shared_state['productStatus'] = 'Barcode verified — billing information ready'
                else:
                    shared_state['productName'] = 'Unknown Product'
                    shared_state['productBrand'] = 'Unknown'
                    shared_state['productQuantity'] = '--'
                    shared_state['productPrice'] = None
                    shared_state['productStatus'] = 'Barcode detected but product not in database'

        def localization_cb(self, msg):
            p = msg.pose.pose
            yaw = math.atan2(2.0 * p.orientation.w * p.orientation.z, 1.0 - 2.0 * p.orientation.z * p.orientation.z)
            with state_lock:
                shared_state['robotX'] = float(p.position.x)
                shared_state['robotY'] = float(p.position.y)
                shared_state['robotYaw'] = float(yaw)

        def odom_cb(self, msg):
            p = msg.pose.pose
            yaw = math.atan2(2.0 * p.orientation.w * p.orientation.z, 1.0 - 2.0 * p.orientation.z * p.orientation.z)
            with state_lock:
                # Only use odom if localization is not available
                if shared_state.get('localization_source') != 'rtabmap':
                    shared_state['robotX'] = float(p.position.x)
                    shared_state['robotY'] = float(p.position.y)
                    shared_state['robotYaw'] = float(yaw)


async def broadcast_state():
    """Periodically broadcast the current state to all connected clients."""
    while True:
        with state_lock:
            state_snapshot = json.dumps(shared_state)
        
        # Send to all connected clients
        if connected_clients:
            disconnected = set()
            for client in connected_clients:
                try:
                    await client.send(state_snapshot)
                except websockets.exceptions.ConnectionClosed:
                    disconnected.add(client)
                except Exception as e:
                    print(f"Error sending to client: {e}")
                    disconnected.add(client)
            
            # Remove disconnected clients
            connected_clients.difference_update(disconnected)
        
        await asyncio.sleep(0.25)  # 4 Hz update rate


async def handle_client(websocket):
    """Handle a new WebSocket client connection."""
    connected_clients.add(websocket)
    print(f"Client connected. Total clients: {len(connected_clients)}")
    
    try:
        # Send initial state
        with state_lock:
            await websocket.send(json.dumps(shared_state))
        
        # Handle incoming commands
        async for message in websocket:
            try:
                data = json.loads(message)
                command = data.get('command')
                
                print(f"Received command: {command}")
                
                # Handle commands (these would be forwarded to ROS/Nav2)
                if command == 'start_workflow':
                    with state_lock:
                        shared_state['workflowState'] = 'IDLE'
                        shared_state['selectedObject'] = None
                        shared_state['targetLocked'] = False
                        shared_state['navigationStatus'] = 'WAITING'
                elif command == 'pause':
                    with state_lock:
                        shared_state['navigationStatus'] = 'PAUSED'
                elif command == 'cancel':
                    with state_lock:
                        shared_state['navigationStatus'] = 'CANCELED'
                        shared_state['targetLocked'] = False
                        shared_state['workflowState'] = 'IDLE'
                elif command == 'emergency_stop':
                    with state_lock:
                        shared_state['navigationStatus'] = 'EMERGENCY STOP'
                        shared_state['targetLocked'] = False
                        shared_state['workflowState'] = 'ERROR'
                elif command == 'complete_delivery':
                    with state_lock:
                        shared_state['navigationStatus'] = 'DELIVERY COMPLETE'
                        shared_state['workflowState'] = 'DELIVERY_COMPLETE'
                elif command == 'navigate_to_object':
                    with state_lock:
                        shared_state['workflowState'] = 'NAVIGATING_TO_OBJECT'
                        shared_state['navigationStatus'] = 'NAVIGATING'
                elif command == 'pickup':
                    with state_lock:
                        shared_state['workflowState'] = 'NAVIGATING_TO_CUSTOMER'
                elif command == 'navigate_to_customer':
                    with state_lock:
                        shared_state['workflowState'] = 'NAVIGATING_TO_CUSTOMER'
                        shared_state['navigationStatus'] = 'DELIVERING'
                elif command == 'select_object':
                    obj_name = data.get('object')
                    with state_lock:
                        shared_state['selectedObject'] = obj_name
                        shared_state['workflowState'] = 'OBJECT_SELECTION'
                
                # In a real implementation, these commands would be forwarded to ROS
                # via publishers or action clients
                
            except json.JSONDecodeError:
                print("Invalid JSON received")
            except Exception as e:
                print(f"Error handling command: {e}")
                
    except websockets.exceptions.ConnectionClosed:
        print("Client disconnected")
    finally:
        connected_clients.remove(websocket)
        print(f"Client disconnected. Total clients: {len(connected_clients)}")


async def main():
    """Main server entry point."""
    print(f"Starting WebSocket bridge server on port {WEBSOCKET_PORT}")
    
    # Start ROS node if available
    if ROS_AVAILABLE:
        rclpy.init()
        bridge_node = BridgeNode()
        
        # Run ROS spinning in a separate thread
        ros_thread = threading.Thread(
            target=lambda: rclpy.spin_once(bridge_node, timeout_sec=0.01),
            daemon=True
        )
        ros_thread.start()
    else:
        print("Running in simulation mode (no ROS)")
        # Simulate some state changes for testing
        def simulate_state():
            import random
            while True:
                time.sleep(2)
                with state_lock:
                    shared_state['cameraOnline'] = True
                    shared_state['robotX'] = random.uniform(0, 5)
                    shared_state['robotY'] = random.uniform(0, 5)
                    shared_state['robotYaw'] = random.uniform(0, 6.28)
                    # Simulate detections
                    if random.random() > 0.5:
                        shared_state['detections'] = {
                            'bottle': {'score': 0.95, 'box': [100, 100, 200, 200]}
                        }
                    else:
                        shared_state['detections'] = {}
        
        sim_thread = threading.Thread(target=simulate_state, daemon=True)
        sim_thread.start()
    
    # Start state broadcaster
    broadcaster_task = asyncio.create_task(broadcast_state())
    
    # Start WebSocket server
    async with websockets.serve(handle_client, "0.0.0.0", WEBSOCKET_PORT):
        print(f"WebSocket server running on ws://0.0.0.0:{WEBSOCKET_PORT}")
        await asyncio.Future()  # Run forever


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("\nShutting down server...")
        if ROS_AVAILABLE:
            rclpy.shutdown()

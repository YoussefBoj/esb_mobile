import { BleManager } from 'react-native-ble-plx';
import { Platform, PermissionsAndroid } from 'react-native';

const manager = new BleManager();

// UUIDs for ESP32 (adapt to your ESP32 code)
const SERVICE_UUID = '4fafc201-1fb5-459e-8fcc-c5c9c331914b';
const TEMP_CHARACTERISTIC_UUID = 'beb5483e-36e1-4688-b7f5-ea07361b26a8';
const BPM_CHARACTERISTIC_UUID = 'beb5483e-36e1-4688-b7f5-ea07361b26a9';

let connectedDevice = null;

export const requestPermissions = async () => {
  if (Platform.OS === 'android') {
    const granted = await PermissionsAndroid.requestMultiple([
      PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
      PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
    ]);
    return Object.values(granted).every(
      (status) => status === PermissionsAndroid.RESULTS.GRANTED
    );
  }
  return true;
};

export const scanAndConnect = async (onDataReceived, onError) => {
  try {
    const hasPermission = await requestPermissions();
    if (!hasPermission) {
      throw new Error('Bluetooth permissions not granted');
    }

    console.log('Scanning for devices...');

    manager.startDeviceScan([SERVICE_UUID], null, async (error, device) => {
      if (error) {
        console.error('Scan error:', error);
        onError(error);
        return;
      }

      if (device && device.name && device.name.includes('ESP32')) {
        console.log('Found ESP32:', device.name);
        manager.stopDeviceScan();

        try {
          connectedDevice = await device.connect();
          console.log('Connected to device');

          await connectedDevice.discoverAllServicesAndCharacteristics();
          console.log('Services discovered');

          // Read temperature
          connectedDevice.monitorCharacteristicForService(
            SERVICE_UUID,
            TEMP_CHARACTERISTIC_UUID,
            (error, characteristic) => {
              if (error) {
                console.error('Temp monitoring error:', error);
                return;
              }
              const value = characteristic.value;
              const temperature = parseFloat(
                Buffer.from(value, 'base64').toString('utf-8')
              );
              onDataReceived({ type: 'temperature', value: temperature });
            }
          );

          // Read BPM
          connectedDevice.monitorCharacteristicForService(
            SERVICE_UUID,
            BPM_CHARACTERISTIC_UUID,
            (error, characteristic) => {
              if (error) {
                console.error('BPM monitoring error:', error);
                return;
              }
              const value = characteristic.value;
              const bpm = parseInt(
                Buffer.from(value, 'base64').toString('utf-8')
              );
              onDataReceived({ type: 'bpm', value: bpm });
            }
          );
        } catch (connectError) {
          console.error('Connection error:', connectError);
          onError(connectError);
        }
      }
    });

    // Timeout after 10 seconds
    setTimeout(() => {
      manager.stopDeviceScan();
      if (!connectedDevice) {
        onError(new Error('Device not found'));
      }
    }, 10000);
  } catch (error) {
    console.error('BLE error:', error);
    onError(error);
  }
};

export const disconnect = async () => {
  if (connectedDevice) {
    await connectedDevice.cancelConnection();
    connectedDevice = null;
    console.log('Disconnected');
  }
};

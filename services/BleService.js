// Mock BleService.js with simulated data
// This version simulates Bluetooth connection without real hardware

let simulationInterval = null;

export const requestPermissions = async () => {
  console.log('✅ Mock: Bluetooth permissions granted');
  return Promise.resolve(true);
};

export const scanAndConnect = async (onDataReceived, onError) => {
  console.log('🔍 Mock: Scanning for ESP32 devices...');

  // Simulate finding device after 2 seconds
  setTimeout(() => {
    console.log('✅ Mock: ESP32 device found and connected');

    // Simulate receiving data every 2 seconds
    simulationInterval = setInterval(() => {
      // Generate random temperature between 36.0 and 37.5
      const temperature = 36.0 + Math.random() * 1.5;

      // Generate random BPM between 60 and 90
      const bpm = 60 + Math.floor(Math.random() * 30);

      console.log('📊 Mock data received:', { temperature: temperature.toFixed(1), bpm });

      // Send temperature
      onDataReceived({
        type: 'temperature',
        value: parseFloat(temperature.toFixed(1))
      });

      // Send BPM after 500ms
      setTimeout(() => {
        onDataReceived({
          type: 'bpm',
          value: bpm
        });
      }, 500);

    }, 3000); // Every 3 seconds

  }, 2000);
};

export const disconnect = async () => {
  if (simulationInterval) {
    clearInterval(simulationInterval);
    simulationInterval = null;
  }
  console.log('✅ Mock: Disconnected from ESP32');
};

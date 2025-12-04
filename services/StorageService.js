// Mock StorageService.js with static demo data
// This version uses in-memory data instead of SQLite

let mockUsers = [
  { id: 1, name: "XXXX XXXX", email: "demo@test.com", password: "123456" }
];

let mockMeasurements = [
  { id: 1, user_id: 1, temperature: 36.5, bpm: 72, timestamp: new Date().toISOString() },
  { id: 2, user_id: 1, temperature: 36.8, bpm: 75, timestamp: new Date(Date.now() - 3600000).toISOString() },
  { id: 3, user_id: 1, temperature: 37.0, bpm: 80, timestamp: new Date(Date.now() - 7200000).toISOString() },
  { id: 4, user_id: 1, temperature: 36.6, bpm: 70, timestamp: new Date(Date.now() - 86400000).toISOString() },
  { id: 5, user_id: 1, temperature: 36.7, bpm: 73, timestamp: new Date(Date.now() - 172800000).toISOString() },
];

export const initDatabase = async () => {
  console.log('✅ Mock database initialized with demo data');
  return Promise.resolve();
};

export const register = async (name, email, password) => {
  const newUser = {
    id: mockUsers.length + 1,
    name,
    email,
    password,
    created_at: new Date().toISOString()
  };
  mockUsers.push(newUser);
  console.log('✅ User registered:', email);
  return { success: true, userId: newUser.id };
};

export const login = async (email, password) => {
  const user = mockUsers.find(u => u.email === email && u.password === password);
  if (user) {
    console.log('✅ Login successful:', email);
    return { success: true, user };
  }
  console.log('❌ Login failed:', email);
  return { success: false };
};

export const saveMeasurement = async (userId, temperature, bpm) => {
  const newMeasurement = {
    id: mockMeasurements.length + 1,
    user_id: userId,
    temperature,
    bpm,
    timestamp: new Date().toISOString()
  };
  mockMeasurements.push(newMeasurement);
  console.log('✅ Measurement saved:', { temperature, bpm });
  return { success: true };
};

export const getWeeklySummary = async (userId) => {
  const userMeasurements = mockMeasurements.filter(m => m.user_id === userId);

  if (userMeasurements.length === 0) {
    return { avgTemp: 36.5, avgBpm: 72, count: 0 };
  }

  const avgTemp = userMeasurements.reduce((sum, m) => sum + m.temperature, 0) / userMeasurements.length;
  const avgBpm = userMeasurements.reduce((sum, m) => sum + m.bpm, 0) / userMeasurements.length;

  console.log('✅ Weekly summary calculated:', { avgTemp, avgBpm, count: userMeasurements.length });
  return {
    avgTemp,
    avgBpm,
    count: userMeasurements.length
  };
};

export const getDailyData = async (userId) => {
  // Generate mock daily data for the past 7 days
  const dailyData = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date(Date.now() - i * 86400000);
    dailyData.push({
      date: date.toISOString().split('T')[0],
      avgTemp: 36.5 + Math.random() * 0.8,
      avgBpm: 70 + Math.floor(Math.random() * 15)
    });
  }

  console.log('✅ Daily data generated:', dailyData.length, 'days');
  return dailyData;
};

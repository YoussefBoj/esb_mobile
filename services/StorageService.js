import * as SQLite from 'expo-sqlite';

let db = null;

export const initDatabase = async () => {
  db = await SQLite.openDatabaseAsync('healthmonitor.db');

  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS measurements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      temperature REAL NOT NULL,
      bpm INTEGER NOT NULL,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id)
    );
  `);

  console.log('Database initialized');
};

export const register = async (name, email, password) => {
  try {
    const result = await db.runAsync(
      'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
      [name, email, password]
    );
    return { success: true, userId: result.lastInsertRowId };
  } catch (error) {
    console.error('Registration error:', error);
    return { success: false, error: error.message };
  }
};

export const login = async (email, password) => {
  try {
    const user = await db.getFirstAsync(
      'SELECT * FROM users WHERE email = ? AND password = ?',
      [email, password]
    );
    return user ? { success: true, user } : { success: false };
  } catch (error) {
    console.error('Login error:', error);
    return { success: false, error: error.message };
  }
};

export const saveMeasurement = async (userId, temperature, bpm) => {
  try {
    await db.runAsync(
      'INSERT INTO measurements (user_id, temperature, bpm) VALUES (?, ?, ?)',
      [userId, temperature, bpm]
    );
    return { success: true };
  } catch (error) {
    console.error('Save measurement error:', error);
    return { success: false, error: error.message };
  }
};

export const getWeeklySummary = async (userId) => {
  try {
    const result = await db.getFirstAsync(
      `SELECT 
        AVG(temperature) as avgTemp, 
        AVG(bpm) as avgBpm, 
        COUNT(*) as count
      FROM measurements 
      WHERE user_id = ? AND timestamp >= datetime('now', '-7 days')`,
      [userId]
    );
    return result || { avgTemp: 0, avgBpm: 0, count: 0 };
  } catch (error) {
    console.error('Weekly summary error:', error);
    return { avgTemp: 0, avgBpm: 0, count: 0 };
  }
};

export const getDailyData = async (userId) => {
  try {
    const results = await db.getAllAsync(
      `SELECT 
        DATE(timestamp) as date,
        AVG(temperature) as avgTemp,
        AVG(bpm) as avgBpm
      FROM measurements 
      WHERE user_id = ? AND timestamp >= datetime('now', '-7 days')
      GROUP BY DATE(timestamp)
      ORDER BY date ASC`,
      [userId]
    );
    return results;
  } catch (error) {
    console.error('Daily data error:', error);
    return [];
  }
};

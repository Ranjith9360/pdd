import fs from 'fs';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'demo_db.json');

// Initialize store from file or empty
const loadData = () => {
  try {
    if (fs.existsSync(DB_PATH)) {
      return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
    }
  } catch (err) {
    console.error('Error loading demo DB:', err);
  }
  return {
    users: [],
    rides: [],
    drivers: [],
    pendingOtps: {}
  };
};

export const demoStore = loadData();

export const saveDemoData = () => {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(demoStore, null, 2));
  } catch (err) {
    console.error('Error saving demo DB:', err);
  }
};

// Helper to simulate MongoDB ID
const generateId = () => Math.random().toString(36).substr(2, 9);

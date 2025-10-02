const path = require("path");
const fs = require("fs");
const Database = require("better-sqlite3");

const isFlyIO = process.env.FLY_APP_NAME !== undefined;

// Base directory for DBs
const DB_DIR = isFlyIO 
  ? "/data/db"                       // Fly.io persistent volume
  : path.join(__dirname, "..", "data", "db");  // Local dev path

if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

console.log(`Database directory: ${DB_DIR}`);

// Helper to open DBs safely
function openDb(fileName) {
  const dbPath = path.join(DB_DIR, fileName);
  try {
    const db = new Database(dbPath);
    db.pragma("foreign_keys = ON");
    console.log(`Opened database: ${fileName}`);
    return db;
  } catch (err) {
    console.error(`Failed to open database ${fileName}:`, err.message);
    throw err;
  }
}

// Open DBs
const userDb = openDb("user.db");
const sysDb = openDb("systeme.db");

function getTopicsByRole(role) {
  const stmt = userDb.prepare(`
    SELECT topic, action 
    FROM MQTT_Topics_permissions
    WHERE role = ?
  `);
  return stmt.all(role);
}

function getTopicsForNode(nodeId) {
  const stmt = userDb.prepare(`
    SELECT topic, action, effect
    FROM Nodes_mqtt_acl
    WHERE node_id = ?
  `);
  return stmt.all(nodeId);
}

function insertDevice({ device_id, user_id, type, name, os, browser, status, first_login }) {
  const stmt = userDb.prepare(`
    INSERT INTO Devices (device_id, user_id, type, name, os, browser, status, login_at, first_login)
    VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'), ?)
    RETURNING device_id, name, os, browser, status, login_at, last_seen
  `);

  const device = stmt.get(device_id, user_id, type, name, os, browser, status, first_login);
  return device;
}

function insertMqttDev(clientId, deviceId, status = 'login...') {
  const stmt = userDb.prepare(`
    INSERT INTO MQTT (client_id, device_id, status)
    VALUES (?, ?, ?)
  `);

  const info = stmt.run(clientId, deviceId, status);
  return info; // contains changes, lastInsertRowid, etc.
}

// Example usage:
const result = getTopicsByRole('admin');
console.log(result);


module.exports = {
    userDb,
    sysDb,
    getTopicsByRole,
    getTopicsForNode,
    insertDevice,
    insertMqttDev
};

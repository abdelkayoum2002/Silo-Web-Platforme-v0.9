const express = require('express');
const UAParser = require('ua-parser-js');
const jwt = require('jsonwebtoken');
const path = require("path");
const fs = require("fs");

const { v4: uuidv4 } = require('uuid');
const {verifyHash} = require('@security/hash');
const {insertDevice, insertMqttDev, userDb} = require('@database/database');
const {randomDeviceName} = require('@helper/login');
const {parseDuration} = require('@helper/time_convert');
const { getIO } = require('@init/socket');
const api = express.Router();
//const { isAuth, validateUser } = require('./middlewares');

//--var--//
const isFlyIO = process.env.FLY_APP_NAME !== undefined;

// Base directory for ProfilePics
const ProfPic_DIR = isFlyIO 
  ? "/data/uploads"                       // Fly.io persistent volume
  : path.join(__dirname, "..", "data", "uploads");  // Local dev path

if (!fs.existsSync(ProfPic_DIR)) {
  fs.mkdirSync(ProfPic_DIR, { recursive: true });
}
const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN;

//Login
api.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const parser = new UAParser(req.headers['user-agent']);
  const uaResult = parser.getResult();
  const os = uaResult.os.name + " " + (uaResult.os.version || "");
  const browser = uaResult.browser.name + " " + (uaResult.browser.version || "");
  const deviceName = randomDeviceName();
  try {
    const user = userDb.prepare('SELECT * FROM Users WHERE username = ?').get(username);
     // Check if user exists
    if (!user) {
      return res.render('login', { error: 'Invalid credentials' });
    }
    
    // Actually verify the password!
    const isValid = await verifyHash(password, user.password);
    
    if (!isValid) {
      return res.render('login', { error: 'Invalid credentials' });
    }

    const deviceId = `DEV-${uuidv4()}`;
    const mqtt_client_id = `MQTT_${uuidv4().slice(0, 8)}`;

    const device = insertDevice({
        device_id: deviceId,
        user_id: user.id,
        type: 'user_device',
        name: deviceName,
        os: os || "Unknown OS",
        browser: browser || "Unknown Browser",
        status: 'Online',
        first_login: 1
    });
    device.add = true;
    insertMqttDev(mqtt_client_id, deviceId)
    getIO().to(`user:${user.id}`).emit("device", device);
    // generate token
    const token = jwt.sign(
      { device_id : deviceId,user,role:user.role},
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );
    // set cookies
    res.cookie('token', token, {
      httpOnly: true,      // prevent JavaScript access
      secure: process.env.NODE_ENV === 'production',        // true if using HTTPS
      sameSite: 'strict',  // protect against CSRF
      maxAge:  parseDuration(JWT_EXPIRES_IN) 
    });
    /*const decoded = jwt.decode(token);

    // exp is in UNIX seconds (UTC)
    const expire = decoded.exp;
    const now = decoded.iat; // issued at, also UNIX seconds

    const created_date = now;
    const expire_date = expire;
    userDb.prepare(`
      INSERT INTO Tokens (device_id, token, created_date, expire_date)
      VALUES (?, ?, ?, ?)
    `).run(deviceId, token, created_date, expire_date);*/
    res.redirect(`/dashboard`);
  } catch (error) {
    console.error('Login error:', error);
    res.render('login', { error: 'Internal server error' });
  }
});

// MQTT credentials
api.get("/mqtt-credentials", (req, res) => {
  const isProd = process.env.NODE_ENV === "production";
  const host = isProd ? req.hostname : "localhost";
  const proto = isProd && req.secure ? "wss" : "ws";
  const port = isProd ? process.env.MQTT_WSS_PORT : process.env.MQTT_WS_PORT;
  res.json({
    url: `${proto}://${host}:${port}`,
    clientId: "web_" + Math.random().toString(16).slice(2),
    username: process.env.MQTT_USER || "guest",
    password: process.env.MQTT_PASS || "guest",
  });
});

api.get("/MyProfilePic", authenticate, (req, res) => {
  const userId = req.user.id;
  // Look up the hashed file in DB
  const row = userDb.prepare("SELECT profile_pic FROM Users WHERE id = ?").get(userId);

  if (!row || !row.profile_pic) {
    return res.status(404).json({ error: "Picture not found" });
  }

  const hashed_name = row.profile_pic;
  const storedFile = path.join(ProfPic_DIR, hashed_name);
  if (!fs.existsSync(storedFile)) {
    return res.status(404).json({ error: "Stored file missing" });
  }

  // Random suffix
  const randomStr = uuidv4().split("-")[0];
  const newFileName = `ProfilePic_${randomStr}`;

  // Headers
  res.setHeader("Content-Disposition", `inline; filename="${newFileName}"`);
  res.setHeader("Content-Type", "image/jpeg");

  // Stream file
  fs.createReadStream(storedFile).pipe(res);
});

api.get('/MyProfileInfo', authenticate, (req, res) => {
  try {
    const userId = req.user.id;
    // SQL query (with JOIN to include role description)
    const stmt = userDb.prepare(`
      SELECT 
        u.id,
        u.full_name,
        u.phone_number,
        u.email,
        u.role,
        r.description AS role_description,
        u.status,
        u.location,
        u.created_date
      FROM Users u
      LEFT JOIN Users_Roles r ON u.role = r.role
      WHERE u.id = ?
    `);

    const user = stmt.get(userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (err) {
    console.error('Error fetching user:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

module.exports = api;
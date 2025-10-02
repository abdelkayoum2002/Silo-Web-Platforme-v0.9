const aedes = require('aedes')()
const net = require('net')
const ws = require("ws");
//const mqttWildcard = require('mqtt-wildcard'); 
//const jwt = require('jsonwebtoken');
//const {userDb} = require('./database');
require("dotenv").config();  

// Constants
const JWT_SECRET = process.env.JWT_SECRET

/// ---- Ports ----
const TCP_PORT = process.env.MQTT_TCP_PORT || 1884; 
const WS_PORT = process.env.MQTT_WS_PORT || 1885;

// ---- TCP Broker ----
const tcpServer = net.createServer(aedes.handle);
const tcpReady = new Promise((resolve) => {
  tcpServer.listen(TCP_PORT, () => {
    const host =
      process.env.RENDER_EXTERNAL_HOSTNAME ||
      (process.env.FLY_APP_NAME && `${process.env.FLY_APP_NAME}.fly.dev`) ||
      process.env.RAILWAY_STATIC_URL ||
      (process.env.HEROKU_APP_NAME && `${process.env.HEROKU_APP_NAME}.herokuapp.com`) ||
      "localhost";

    console.log(`🟢 TCP broker listening on mqtt://${host}:${TCP_PORT}`);
    resolve();
  });
});

// ---- WS Broker ----
const wsReady = new Promise((resolve, reject) => {
    try {
      const wss = new ws.Server({ port: WS_PORT, verifyClient: (info, done) => {
        const origin = info.origin;
        // allow all origins (for testing)
        done(true);
        // or allow specific origins:
        // if(origin === "https://your-app.fly.dev") done(true);
        // else done(false);
      }});
      wss.on("connection", (socket) => {
        const stream = ws.createWebSocketStream(socket);
        aedes.handle(stream);
      });
      const host =
        process.env.RENDER_EXTERNAL_HOSTNAME ||
        (process.env.FLY_APP_NAME && `${process.env.FLY_APP_NAME}.fly.dev`) ||
        process.env.RAILWAY_STATIC_URL ||
        (process.env.HEROKU_APP_NAME && `${process.env.HEROKU_APP_NAME}.herokuapp.com`) ||
        "localhost";

      console.log(`🟢 MQTT WS broker listening on ws://localhost:${WS_PORT}`);
      resolve();
    } catch (err) {
      reject(err);
    }
});

Promise.all([tcpReady, wsReady]).then(() => {
    console.log("🚀 Both TCP + WS brokers up, ready!");
});

// server.js - Main entry point
require('module-alias/register');
require("dotenv").config();
require('./broker'); // Start MQTT broker
/*const { connectDB } = */require('@src/database');
const app = require('@init/app');
const http = require('http');
// Connect to database
//no need

const server = http.createServer(app);

// Initialize Socket.IO
require('@init/socket')(server);

const PORT = process.env.PORT || 3000;

server.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server running on port ${PORT}`);
});


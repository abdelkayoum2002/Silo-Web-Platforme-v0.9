require("dotenv").config();
const express = require('express');
//const fs = require("fs");
const http = require('http');
//const multer = require("multer");
const { Server } = require('socket.io');
require('./broker'); // TO start the broker
//const { v4: uuidv4 } = require('uuid'); 
const bodyParser = require('body-parser');
const path = require('path');
const { SocketAddress } = require("net");
//const cookieParser = require('cookie-parser');
//const UAParser = require('ua-parser-js');
//const jwt = require('jsonwebtoken');
//const cookie = require("cookie");
//const bcrypt = require('bcryptjs');
//const { sysDb, userDb } = require('./database');
//const {Set_event} = require('./db')
//const {hashPassword} =require('./security')

// Initialize the app 
const app = express();
const server = http.createServer(app);
// Attach Socket.IO to main HTTP(S) server
const io = new Server(server, {
  cors: {
    origin: "*",        // adjust in prod
  }
});

// Middleware
app.use(express.json());
//app.use(cookieParser());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
// Enable trust proxy so req.secure works correctly behind Fly.io's proxy
app.enable("trust proxy");

// Routes
app.get('/', (req, res) => {
  res.render('main');
});


// Handle socket.io connections
io.on('connection', (socket) => {
  console.log('Client connected', socket.id);
  socket.on("message", (msg) => {
    console.log(msg);
  });
  socket.emit('message',`Welcome! socket.id`);
  
});

app.get("/mqtt-credentials", (req, res) => {
  const isProd = process.env.NODE_ENV === "production";
  const host = isProd ? req.hostname : "localhost:1885";
  const proto = isProd && req.secure ? "wss" : "ws";

  const credentials = {
    url: `${proto}://${host}:8884`,
    clientId: "web_" + Math.random().toString(16).slice(2),
    username: process.env.MQTT_USER || "guest",
    password: process.env.MQTT_PASS || "guest",
  };

  res.json(credentials);
});



const PORT = process.env.PORT || 3000; //-> HTTP port
// Start the server
server.listen(PORT,"0.0.0.0", () => {
    console.log(`🚀 Http Server running on Port ${PORT}`);
});

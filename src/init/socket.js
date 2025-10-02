//socket.js
const { Server } = require('socket.io');
//const { socketAuth } = require('@middlewares_socket/socket-middlewares');
const socketEvents = require('@routes_socket/socket-events');

let io;

const initSocket = (server) => {
  io = new Server(server, {
    cors: { origin: "*" }
  });

  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);
    socket.emit('message', `Welcome! ${socket.id}`);
    
    socketEvents(socket, io);
  });

  return io;
};

const getIO = () => {
  if (!io) {
    throw new Error('Socket.io not initialized! Call initSocket first.');
  }
  return io;
};

module.exports = initSocket;
module.exports.getIO = getIO;
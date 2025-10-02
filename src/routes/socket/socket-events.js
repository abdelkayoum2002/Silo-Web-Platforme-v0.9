//socket-events.js

module.exports = (socket, io) => {
  
  // Message event
  socket.on('message', (msg) => {
    console.log('Message from', socket.id, ':', msg);
    socket.emit('message-response', { 
      status: 'received', 
      data: msg,
      timestamp: Date.now()
    });
  });

  // Custom event
  socket.on('custom-event', (data) => {
    console.log('Custom event:', data);
    // Broadcast to all except sender
    socket.broadcast.emit('notification', {
      from: socket.id,
      data: data
    });
  });

  // Join room
  socket.on('join-room', (roomName) => {
    socket.join(roomName);
    console.log(`${socket.id} joined room: ${roomName}`);
    
    // Notify others in the room
    socket.to(roomName).emit('user-joined', { 
      socketId: socket.id,
      room: roomName
    });
  });

  // Leave room
  socket.on('leave-room', (roomName) => {
    socket.leave(roomName);
    console.log(`${socket.id} left room: ${roomName}`);
    
    socket.to(roomName).emit('user-left', { 
      socketId: socket.id,
      room: roomName
    });
  });

  // Send message to specific room
  socket.on('room-message', ({ room, message }) => {
    io.to(room).emit('room-message', {
      from: socket.id,
      room: room,
      message: message,
      timestamp: Date.now()
    });
  });

  // Broadcast to all clients
  socket.on('broadcast', (data) => {
    io.emit('broadcast', {
      from: socket.id,
      data: data
    });
  });

  // Private message to specific socket
  socket.on('private-message', ({ to, message }) => {
    io.to(to).emit('private-message', {
      from: socket.id,
      message: message
    });
  });

  // Disconnect event
  socket.on('disconnect', (reason) => {
    console.log('Client disconnected:', socket.id, 'Reason:', reason);
    // Clean up user data, notify rooms, etc.
  });

  // Error handling
  socket.on('error', (error) => {
    console.error('Socket error:', socket.id, error);
  });
};
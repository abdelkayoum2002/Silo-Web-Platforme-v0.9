



const rateLimit = (socket) => {
  return (data, callback) => {
    const now = Date.now();
    
    // Reset counter every minute
    if (now - socket.limitWindow > 60000) {
      socket.messageCount = 0;
      socket.limitWindow = now;
    }
    
    socket.messageCount++;
    
    if (socket.messageCount > socket.messageLimit) {
      return callback({ error: 'Rate limit exceeded. Try again later.' });
    }
    
    callback(null, data);
  };
};

module.exports = {
  rateLimiter
};
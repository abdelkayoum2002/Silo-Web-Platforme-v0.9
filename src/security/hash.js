const bcrypt = require('bcryptjs');

async function verifyHash(hash, storedHash) {
  if (typeof hash !== 'string' || typeof storedHash !== 'string') {
    throw new TypeError('Invalid arguments');
  }
  return bcrypt.compare(hash, storedHash);
}


module.exports = {
    verifyHash,

};
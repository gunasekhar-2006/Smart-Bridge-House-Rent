const jwt = require('jsonwebtoken');

const generateToken = (userId, role) => {
  return jwt.sign(
    { id: userId, role: role },
    process.env.JWT_SECRET || 'devsecretjwtkey1234567890',
    {
      expiresIn: '30d',
    }
  );
};

module.exports = generateToken;

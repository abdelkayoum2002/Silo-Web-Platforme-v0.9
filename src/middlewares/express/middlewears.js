// middlewares.js
const jwt = require('jsonwebtoken');


//--var--//
const JWT_SECRET = process.env.JWT_SECRET;


function authenticate(req, res, next) {
  const token = req.cookies.token;
  if (!token) {
    req.user = null; // No user authenticated
    return next();
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    req.user_id = decoded.id;
    next();
  } catch {
    req.user = null; // Invalid token
    next();
  }
}

function isAuth(req, res, next) {
  const publicPaths = ['/', '/login', '/register'];
  
  // If accessing public paths and user IS authenticated, redirect to dashboard
  if (publicPaths.includes(req.path) && req.user) {
    return res.redirect('/dashboard');
  }

  // If accessing protected routes and user is NOT authenticated, redirect to /
  if (!publicPaths.includes(req.path) && !req.user) {
    return res.redirect('/');
  }

  next();
}
// 🔒 Authenticate user and protect routes
function routeAuth(req, res, next) {
  const publicPaths = ['/', '/login', '/register'];
  const token = req.cookies.token;
  if (!token) {
    if (publicPaths.includes(req.path)) return next();
    return res.redirect('/');
  }

  // Try to authenticate user
  if (token) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      if (publicPaths.includes(req.path)) {
        console.log('he is in the path',req.path)
        return res.redirect('/dashboard');
      }
      req.user = decoded;
      req.user_id = decoded.id;
    } catch {
      if (!publicPaths.includes(req.path)) {
        return res.redirect('/');
      }
    }
  }

  next();
}
// 🔄 Renew user session by issuing a fresh JWT cookie
function renewSession(req, res, next) {
  const { iat, exp, ...cleanPayload } = req.user;
  console.log(cleanPayload);

  const token = jwt.sign(cleanPayload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });

  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: parseDuration(process.env.JWT_EXPIRES_IN),
  });

  next();
}

// Error handler
const errorHandler = (err, req, res, next) => {
  console.error('Error:', err.message);
  res.status(err.status || 500).json({ 
    error: err.message || 'Something went wrong' 
  });
};

module.exports = {
  authenticate,
  routeAuth,
  renewSession,
  isAuth,
  errorHandler
};
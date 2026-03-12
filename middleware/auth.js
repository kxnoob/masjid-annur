/**
 * Authentication Middleware
 * Handles session-based authentication for admin panel
 */

// Check if user is authenticated
const isAuthenticated = (req, res, next) => {
  if (req.session && req.session.userId) {
    next();
  } else {
    if (req.xhr || req.headers.accept?.includes('application/json')) {
      res.status(401).json({ error: 'Unauthorized' });
    } else {
      res.redirect('/admin/login');
    }
  }
};

// Check if user is admin
const isAdmin = (req, res, next) => {
  if (req.session && req.session.userRole === 'admin') {
    next();
  } else {
    res.status(403).json({ error: 'Forbidden' });
  }
};

// Make user data available to views
const setUserLocals = (req, res, next) => {
  res.locals.user = req.session.user || null;
  res.locals.isLoggedIn = !!req.session.userId;
  next();
};

module.exports = {
  isAuthenticated,
  isAdmin,
  setUserLocals
};

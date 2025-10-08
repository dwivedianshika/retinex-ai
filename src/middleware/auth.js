export const requireAuth = (req, res, next) => {
  console.log('Auth check - Session user:', req.session?.user);
  console.log('Auth check - Session ID:', req.sessionID);
  
  if (req.session?.user) {
    console.log('User authenticated, proceeding...');
    next();
    return;
  }
  
  console.log('User not authenticated, redirecting to login');
  req.flash('error', 'You need to log in to continue.');
  res.redirect('/login');
};

export const requireGuest = (req, res, next) => {
  if (req.session?.user) {
    res.redirect('/dashboard');
    return;
  }
  next();
};

export const requireRole = (role) => (req, res, next) => {
  if (req.session?.user?.role === role) {
    next();
    return;
  }
  req.flash('error', 'You are not authorised to view that page.');
  res.redirect('/dashboard');
};

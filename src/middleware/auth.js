export const requireAuth = (req, res, next) => {
  if (req.session?.user) {
    next();
    return;
  }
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

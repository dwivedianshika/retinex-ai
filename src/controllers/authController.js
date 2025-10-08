import { validationResult } from 'express-validator';
import { loginSchema, registerSchema } from '../services/validationService.js';
import { loginUser, registerUser } from '../services/authService.js';

export const getLogin = async (req, res) => {
  res.render('pages/login', {
    title: 'RETINEX — Login',
    description: 'Sign in to access your RETINEX dashboard.',
  });
};

export const postLogin = async (req, res, next) => {
  try {
    await Promise.all(loginSchema.map((rule) => rule.run(req)));
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      req.flash('error', errors.array().map((err) => err.msg));
      res.redirect('/login');
      return;
    }

    const user = await loginUser(req.body.email, req.body.password);
    req.session.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };
    
    // Save session before redirecting
    req.session.save((err) => {
      if (err) {
        console.error('Session save error:', err);
        req.flash('error', 'Login failed. Please try again.');
        res.redirect('/login');
        return;
      }
      req.flash('success', `Welcome back ${user.name.split(' ')[0]}!`);
      res.redirect('/dashboard');
    });
  } catch (error) {
    if (error.name === 'AuthError') {
      req.flash('error', error.message);
      res.redirect('/login');
      return;
    }
    next(error);
  }
};

export const getRegister = async (req, res) => {
  res.render('pages/register', {
    title: 'RETINEX — Create account',
    description: 'Set up a secure RETINEX account.',
  });
};

export const postRegister = async (req, res, next) => {
  try {
    await Promise.all(registerSchema.map((rule) => rule.run(req)));
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      req.flash('error', errors.array().map((err) => err.msg));
      res.redirect('/register');
      return;
    }

    const user = await registerUser(req.body);
    req.session.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };
    req.flash('success', 'Account created successfully!');
    res.redirect('/dashboard');
  } catch (error) {
    if (error.name === 'AuthError') {
      req.flash('error', error.message);
      res.redirect('/register');
      return;
    }
    next(error);
  }
};

export const logout = (req, res, next) => {
  // Flash message before destroying session
  req.flash('info', 'Signed out successfully.');
  
  req.session.destroy((err) => {
    if (err) {
      next(err);
      return;
    }
    res.clearCookie('retinex.sid');
    res.redirect('/login');
  });
};

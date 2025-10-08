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
    console.log('Login attempt:', { email: req.body.email, hasPassword: !!req.body.password });
    
    await Promise.all(loginSchema.map((rule) => rule.run(req)));
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('Validation errors:', errors.array());
      req.flash('error', errors.array().map((err) => err.msg));
      res.redirect('/login');
      return;
    }

    console.log('Attempting to login user...');
    const user = await loginUser(req.body.email, req.body.password);
    console.log('User logged in successfully:', { id: user.id, name: user.name, role: user.role });
    
    req.session.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };
    
    console.log('Session user set:', req.session.user);
    
    // Immediate redirect without session save for Vercel compatibility
    req.flash('success', `Welcome back ${user.name.split(' ')[0]}!`);
    console.log('Redirecting to dashboard...');
    res.redirect('/dashboard');
    
  } catch (error) {
    console.error('Login error:', error);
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

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import session from 'express-session';
import flash from 'connect-flash';
import morgan from 'morgan';
import helmet from 'helmet';
import dotenv from 'dotenv';

import authRouter from './routes/authRoutes.js';
import dashboardRouter from './routes/dashboardRoutes.js';
import apiRouter from './routes/apiRoutes.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.set('views', path.join(__dirname, '..', 'views'));
app.set('view engine', 'ejs');

app.use(helmet({
  crossOriginEmbedderPolicy: false,
}));
app.use(morgan('dev'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(
  session({
    name: 'retinex.sid',
    secret: process.env.SESSION_SECRET || 'retinex-secret-change-me',
    resave: true,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: false, // Disable secure for debugging
      maxAge: 1000 * 60 * 60 * 24, // 24 hours
    },
  })
);
app.use(flash());

app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  res.locals.messages = {
    error: req.flash('error'),
    success: req.flash('success'),
    info: req.flash('info'),
  };
  next();
});

app.use(express.static(path.join(__dirname, '..', 'public')));

app.use('/', authRouter);
app.use('/', dashboardRouter);
app.use('/api', apiRouter);

app.use((req, res) => {
  res.status(404).render('pages/404', {
    title: 'Not found',
    description: 'Sorry, the page you were looking for could not be found.',
  });
});

app.use((err, req, res, next) => {
  console.error(err); // eslint-disable-line no-console
  if (req.headers.accept && req.headers.accept.includes('application/json')) {
    res.status(err.status || 500).json({
      status: 'error',
      message: err.message || 'Unexpected error',
    });
    return;
  }
  res.status(err.status || 500).render('pages/error', {
    title: 'Something went wrong',
    message: err.message || 'An unexpected error occurred.',
  });
});

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    const localDomain = process.env.LOCAL_DOMAIN || 'retinex.local';
    const isProduction = process.env.NODE_ENV === 'production';
    const protocol = process.env.HTTPS_ENABLED === 'true' ? 'https' : 'http';
    
    console.log(`\n🚀 ${process.env.APP_NAME || 'RETINEX'} v${process.env.APP_VERSION || '1.0.0'}`);
    console.log(`📍 Server running on:`);
    console.log(`   Local:    ${protocol}://localhost:${PORT}`);
    console.log(`   Network:  ${protocol}://${localDomain}:${PORT}`);
    
    if (isProduction) {
      console.log(`   Production: ${process.env.PRODUCTION_URL}`);
    }
    console.log(`\n💡 Tip: Add '127.0.0.1 ${localDomain}' to your hosts file for custom domain access`);
    console.log(`📊 Environment: ${process.env.NODE_ENV}`);
  });
}

export default app;

import 'dotenv/config';
import apiRoutes from './routes/api';
import shareRoutes from './routes/share';
import express from 'express';
import session from 'express-session';
import cors from 'cors';
import connectSqlite3 from 'connect-sqlite3';
import passport from './auth/passport.js';
import authRoutes from './routes/auth.js';

const app = express();
const SQLiteStore = connectSqlite3(session);

app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true  // allows cookies to be sent cross-origin
}));

app.use(express.json());

app.use(session({
  secret: process.env.SESSION_SECRET!,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,   // JS cannot read this cookie — prevents XSS theft
    maxAge: 7 * 24 * 60 * 60 * 1000  // 7 days
  },
  store: new SQLiteStore({ db: 'sessions.db', dir: './prisma' }) as any
}));

app.use(passport.initialize());
app.use(passport.session());
app.use(authRoutes);

app.use(apiRoutes);
app.use(shareRoutes);

// Basic health-check / root route so browser requests to `/` show a helpful response
app.get('/', (_req, res) => {
  res.send('<h1>GitHub Dashboard API</h1><p>Server is running. Use the API endpoints under <code>/auth</code>.</p>');
});

app.listen(3001, () => {
  console.log('Server running on http://localhost:3001');
});
import { Router } from 'express';
import passport from '../auth/passport.js';

const router = Router();

// Step 1 of OAuth flow — redirects user to GitHub
router.get('/auth/github',
  passport.authenticate('github', { scope: ['read:user', 'repo'] })
);

// Step 2 — GitHub redirects back here after user approves
router.get('/auth/github/callback',
  passport.authenticate('github', { failureRedirect: '/login' }),
  (req, res) => {
    res.redirect(process.env.CLIENT_URL + '/dashboard');
  }
);

// Returns current logged-in user (never exposes the access token)
router.get('/auth/me', (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Not authenticated' });
  const { accessToken, ...safeUser } = req.user as any;
  res.json(safeUser);
});

// Logout and destroy the session
router.post('/auth/logout', (req, res) => {
  req.logout(() => {
    res.json({ ok: true });
  });
});

export default router;
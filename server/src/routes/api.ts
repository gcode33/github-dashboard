import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth';
import {
  getOpenPRs,
  getAssignedIssues,
  getCIStatuses,
  getRepoStats
} from '../services/github';

const router = Router();

// All routes below require a logged-in session
router.use(requireAuth);

router.get('/api/prs', async (req, res) => {
  try {
    const user = req.user as any;
    const data = await getOpenPRs(user.id, user.username);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch pull requests' });
  }
});

router.get('/api/issues', async (req, res) => {
  try {
    const user = req.user as any;
    const data = await getAssignedIssues(user.id);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch issues' });
  }
});

router.get('/api/ci', async (req, res) => {
  try {
    const user = req.user as any;
    const data = await getCIStatuses(user.id);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch CI statuses' });
  }
});

router.get('/api/repos', async (req, res) => {
  try {
    const user = req.user as any;
    const data = await getRepoStats(user.id);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch repos' });
  }
});

// Manual cache bust — hit this if you want fresh data immediately
router.post('/api/refresh', (req, res) => {
  const user = req.user as any;
  const { cache } = require('../lib/cache');
  cache.del(`prs:${user.id}`);
  cache.del(`issues:${user.id}`);
  cache.del(`ci:${user.id}`);
  cache.del(`repos:${user.id}`);
  res.json({ ok: true });
});

export default router;

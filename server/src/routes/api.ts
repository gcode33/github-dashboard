import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth';
import { cache } from '../lib/cache';
import {
  getOpenPRs,
  getAssignedIssues,
  getCIStatuses,
  getRepoStats,
  getFocusData,
  getLanguages,
  getActivity,
  getNotifications,
  getReviewQueue,
  getRateLimit,
  getReleases,
  getReviewAnalytics,
  getInsights,
  getTeamData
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

router.get('/api/focus', async (req, res) => {
  try {
    const user = req.user as any;
    const data = await getFocusData(user.id, user.username);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch focus data' });
  }
});

router.get('/api/languages', async (req, res) => {
  try {
    const user = req.user as any;
    const data = await getLanguages(user.id);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch languages' });
  }
});

router.get('/api/activity', async (req, res) => {
  try {
    const user = req.user as any;
    const data = await getActivity(user.id, user.username);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch activity' });
  }
});

router.get('/api/notifications', async (req, res) => {
  try {
    const user = req.user as any;
    const data = await getNotifications(user.id);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
});

router.get('/api/review-queue', async (req, res) => {
  try {
    const user = req.user as any;
    const data = await getReviewQueue(user.id, user.username);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch review queue' });
  }
});

router.get('/api/rate-limit', async (req, res) => {
  try {
    const user = req.user as any;
    const data = await getRateLimit(user.id);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch rate limit' });
  }
});

router.get('/api/releases', async (req, res) => {
  try {
    const user = req.user as any;
    const data = await getReleases(user.id);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch releases' });
  }
});

router.get('/api/review-analytics', async (req, res) => {
  try {
    const user = req.user as any;
    const data = await getReviewAnalytics(user.id, user.username);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch review analytics' });
  }
});

router.get('/api/insights', async (req, res) => {
  try {
    const user = req.user as any;
    const data = await getInsights(user.id, user.username);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch insights' });
  }
});

router.get('/api/team', async (req, res) => {
  try {
    const user = req.user as any;
    const data = await getTeamData(user.id);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch team data' });
  }
});

// Manual cache bust — hit this if you want fresh data immediately
router.post('/api/refresh', (req, res) => {
  const user = req.user as any;
  cache.del(`prs:${user.id}`);
  cache.del(`issues:${user.id}`);
  cache.del(`ci:${user.id}`);
  cache.del(`repos:${user.id}`);
  cache.del(`focus:${user.id}`);
  cache.del(`languages:${user.id}`);
  cache.del(`activity:${user.id}`);
  cache.del(`notifications:${user.id}`);
  cache.del(`review-queue:${user.id}`);
  cache.del(`rate-limit:${user.id}`);
  cache.del(`releases:${user.id}`);
  cache.del(`review-analytics:${user.id}`);
  cache.del(`insights:${user.id}`);
  cache.del(`team:${user.id}`);
  res.json({ ok: true });
});

export default router;

import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth';
import { getOpenPRs, getAssignedIssues, getCIStatuses } from '../services/github';

const router = Router();

// In-memory share store — tokens expire after 24h
const shares = new Map<string, { data: any; expires: number }>();

function cleanExpired() {
  const now = Date.now();
  for (const [token, entry] of shares) {
    if (entry.expires < now) shares.delete(token);
  }
}

// Create a share link
router.post('/api/share', requireAuth, async (req, res) => {
  try {
    const user = req.user as any;
    const [prs, issues, ci] = await Promise.all([
      getOpenPRs(user.id, user.username),
      getAssignedIssues(user.id),
      getCIStatuses(user.id),
    ]);

    cleanExpired();
    const token = Math.random().toString(36).slice(2, 12);
    shares.set(token, {
      data: {
        username: user.username,
        openPRs: (prs.authored?.length ?? 0) + (prs.reviewRequested?.length ?? 0),
        assignedIssues: issues.length,
        ciFailures: ci.filter((s: any) => s.status === 'failure').length,
      },
      expires: Date.now() + 24 * 60 * 60 * 1000,
    });

    res.json({ token, url: `${process.env.CLIENT_URL}/shared/${token}` });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create share link' });
  }
});

// View a shared dashboard (no auth required)
router.get('/api/shared/:token', (req, res) => {
  cleanExpired();
  const entry = shares.get(req.params.token!);
  if (!entry) return res.status(404).json({ error: 'Share link expired or not found' });
  res.json(entry.data);
});

export default router;

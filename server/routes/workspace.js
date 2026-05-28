import { Router } from 'express';
import { readDb, updateDb } from '../lib/store.js';

const router = Router();

router.get('/', async (_request, response) => {
  const db = await readDb();
  response.json(db.workspace);
});

router.patch('/', async (request, response) => {
  const updates = request.body ?? {};
  const workspace = await updateDb((db) => {
    db.workspace = { ...db.workspace, ...updates, updatedAt: new Date().toISOString() };
    return db.workspace;
  });
  response.json(workspace);
});

router.get('/bootstrap', async (_request, response) => {
  const db = await readDb();
  const activeCalls = db.calls.filter((item) => item.status === 'queued' || item.status === 'active').length;
  const hotLeads = db.leads.filter((item) => item.status === 'Hot').length;
  response.json({
    workspace: db.workspace,
    session: db.session,
    counts: {
      leads: db.leads.length,
      agents: db.agents.length,
      campaigns: db.campaigns.length,
      activeCalls,
      hotLeads
    },
    features: db.workspace.features
  });
});

export default router;

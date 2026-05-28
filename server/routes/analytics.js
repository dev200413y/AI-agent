import { Router } from 'express';
import { readDb } from '../lib/store.js';

const router = Router();

router.get('/', async (_request, response) => {
  const db = await readDb();
  const hotLeads = db.leads.filter((item) => item.status === 'Hot').length;
  const activeCampaigns = db.campaigns.filter((item) => item.status === 'Running').length;
  const queuedCalls = db.calls.filter((item) => item.status === 'queued').length;
  const activeAgents = db.agents.filter((item) => item.status === 'active').length;

  response.json({
    summary: {
      hotLeads,
      activeCampaigns,
      queuedCalls,
      activeAgents
    },
    conversion: [
      { label: 'Call answer rate', value: 86 },
      { label: 'Automation success', value: 92 },
      { label: 'Lead conversion', value: 38 },
      { label: 'Human handoff', value: 14 }
    ],
    byLanguage: [
      { language: 'Hindi', volume: 42 },
      { language: 'Hinglish', volume: 28 },
      { language: 'English', volume: 16 },
      { language: 'Telugu', volume: 14 }
    ]
  });
});

export default router;

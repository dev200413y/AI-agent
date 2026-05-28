import { Router } from 'express';
import { badRequest, notFound } from '../lib/respond.js';
import { generateId, readDb, updateDb } from '../lib/store.js';

const router = Router();

router.get('/', async (_request, response) => {
  const db = await readDb();
  response.json(db.campaigns);
});

router.post('/', async (request, response) => {
  const { name, channel, audience } = request.body ?? {};
  if (!name?.trim() || !channel?.trim() || !audience?.trim()) {
    return badRequest(response, 'name, channel, and audience are required');
  }

  const campaign = await updateDb((db) => {
    const nextCampaign = {
      id: generateId('campaign'),
      name: name.trim(),
      channel: channel.trim(),
      audience: audience.trim(),
      status: request.body.status ?? 'Draft',
      metric: request.body.metric ?? '0 contacts',
      owner: request.body.owner ?? 'AI Campaign Agent',
      createdAt: new Date().toISOString()
    };
    db.campaigns.unshift(nextCampaign);
    return nextCampaign;
  });

  response.status(201).json(campaign);
});

router.patch('/:campaignId', async (request, response) => {
  const { campaignId } = request.params;
  const campaign = await updateDb((db) => {
    const existing = db.campaigns.find((item) => item.id === campaignId);
    if (!existing) return null;
    Object.assign(existing, request.body ?? {}, { updatedAt: new Date().toISOString() });
    return existing;
  });
  if (!campaign) return notFound(response, 'campaign not found');
  response.json(campaign);
});

router.delete('/:campaignId', async (request, response) => {
  const { campaignId } = request.params;
  const removed = await updateDb((db) => {
    const before = db.campaigns.length;
    db.campaigns = db.campaigns.filter((item) => item.id !== campaignId);
    return before !== db.campaigns.length;
  });
  if (!removed) return notFound(response, 'campaign not found');
  response.status(204).send();
});

export default router;

import { Router } from 'express';
import { badRequest, notFound } from '../lib/respond.js';
import { generateId, readDb, updateDb } from '../lib/store.js';

const router = Router();

router.get('/', async (_request, response) => {
  const db = await readDb();
  response.json(db.agents);
});

router.post('/', async (request, response) => {
  const { name, role } = request.body ?? {};
  if (!name?.trim() || !role?.trim()) {
    return badRequest(response, 'name and role are required');
  }

  const agent = await updateDb((db) => {
    const nextAgent = {
      id: generateId('agent'),
      name: name.trim(),
      role: role.trim(),
      channels: request.body.channels ?? ['voice', 'chat'],
      languages: request.body.languages ?? ['Hinglish', 'Hindi'],
      status: request.body.status ?? 'active',
      handoffTarget: request.body.handoffTarget ?? 'Owner',
      createdAt: new Date().toISOString()
    };
    db.agents.push(nextAgent);
    return nextAgent;
  });

  response.status(201).json(agent);
});

router.patch('/:agentId', async (request, response) => {
  const { agentId } = request.params;
  const updates = request.body ?? {};
  const agent = await updateDb((db) => {
    const existing = db.agents.find((item) => item.id === agentId);
    if (!existing) return null;
    Object.assign(existing, updates, { updatedAt: new Date().toISOString() });
    return existing;
  });
  if (!agent) return notFound(response, 'agent not found');
  response.json(agent);
});

router.delete('/:agentId', async (request, response) => {
  const { agentId } = request.params;
  const removed = await updateDb((db) => {
    const before = db.agents.length;
    db.agents = db.agents.filter((item) => item.id !== agentId);
    return before !== db.agents.length;
  });
  if (!removed) return notFound(response, 'agent not found');
  response.status(204).send();
});

export default router;

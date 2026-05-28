import { Router } from 'express';
import { badRequest, notFound } from '../lib/respond.js';
import { generateId, readDb, updateDb } from '../lib/store.js';

const router = Router();

router.get('/', async (_request, response) => {
  const db = await readDb();
  response.json(db.calls);
});

router.post('/mock', async (request, response) => {
  const { number, agent = 'Receptionist', language = 'Hinglish' } = request.body ?? {};
  if (!number?.trim()) {
    return badRequest(response, 'number is required');
  }

  const call = await updateDb((db) => {
    const nextCall = {
      id: generateId('call'),
      number: number.trim(),
      agent,
      language,
      status: 'queued',
      note: request.body.note ?? 'Mock call created from dashboard',
      createdAt: new Date().toISOString()
    };
    db.calls.unshift(nextCall);
    return nextCall;
  });

  response.status(201).json(call);
});

router.patch('/:callId', async (request, response) => {
  const { callId } = request.params;
  const call = await updateDb((db) => {
    const existing = db.calls.find((item) => item.id === callId);
    if (!existing) return null;
    Object.assign(existing, request.body ?? {}, { updatedAt: new Date().toISOString() });
    return existing;
  });
  if (!call) return notFound(response, 'call not found');
  response.json(call);
});

export default router;

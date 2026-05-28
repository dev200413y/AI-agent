import { Router } from 'express';
import { badRequest, notFound } from '../lib/respond.js';
import { generateId, readDb, updateDb } from '../lib/store.js';

const router = Router();

router.get('/', async (request, response) => {
  const db = await readDb();
  const { status, source, search } = request.query;
  let leads = [...db.leads];

  if (status) {
    leads = leads.filter((item) => item.status.toLowerCase() === String(status).toLowerCase());
  }
  if (source) {
    leads = leads.filter((item) => item.source.toLowerCase() === String(source).toLowerCase());
  }
  if (search) {
    const term = String(search).toLowerCase();
    leads = leads.filter((item) =>
      item.name.toLowerCase().includes(term) ||
      item.intent.toLowerCase().includes(term) ||
      item.language.toLowerCase().includes(term)
    );
  }

  response.json(leads);
});

router.post('/', async (request, response) => {
  const { name, source, intent, language } = request.body ?? {};
  if (!name?.trim() || !source?.trim() || !intent?.trim()) {
    return badRequest(response, 'name, source, and intent are required');
  }

  const lead = await updateDb((db) => {
    const nextLead = {
      id: generateId('lead'),
      name: name.trim(),
      source: source.trim(),
      intent: intent.trim(),
      language: language?.trim() || 'Hinglish',
      status: 'New',
      next: 'Awaiting follow-up',
      owner: 'AI Agent',
      createdAt: new Date().toISOString()
    };
    db.leads.unshift(nextLead);
    return nextLead;
  });

  response.status(201).json(lead);
});

router.patch('/:leadId', async (request, response) => {
  const { leadId } = request.params;
  const updates = request.body ?? {};

  const lead = await updateDb((db) => {
    const existing = db.leads.find((item) => item.id === leadId);
    if (!existing) return null;
    Object.assign(existing, updates, { updatedAt: new Date().toISOString() });
    return existing;
  });

  if (!lead) return notFound(response, 'lead not found');
  response.json(lead);
});

router.delete('/:leadId', async (request, response) => {
  const { leadId } = request.params;
  const removed = await updateDb((db) => {
    const before = db.leads.length;
    db.leads = db.leads.filter((item) => item.id !== leadId);
    return db.leads.length !== before;
  });
  if (!removed) return notFound(response, 'lead not found');
  response.status(204).send();
});

export default router;

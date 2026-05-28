import { Router } from 'express';
import { badRequest, notFound } from '../lib/respond.js';
import { generateId, readDb, updateDb } from '../lib/store.js';

const router = Router();

router.get('/session', async (_request, response) => {
  const db = await readDb();
  const user = db.users.find((item) => item.id === db.session.currentUserId) ?? null;
  response.json({
    authenticated: Boolean(user),
    session: db.session,
    user
  });
});

router.post('/demo-login', async (request, response) => {
  const { email, name } = request.body ?? {};
  const loginEmail = email?.trim();

  if (!loginEmail) {
    return badRequest(response, 'email is required');
  }

  const result = await updateDb((db) => {
    let user = db.users.find((item) => item.email.toLowerCase() === loginEmail.toLowerCase());
    if (!user) {
      user = {
        id: generateId('user'),
        name: name?.trim() || loginEmail.split('@')[0],
        email: loginEmail,
        role: 'owner',
        workspaceId: db.workspace.id
      };
      db.users.push(user);
    }

    db.session = {
      currentUserId: user.id,
      lastLoginAt: new Date().toISOString(),
      provider: 'demo'
    };

    return { user, session: db.session };
  });

  response.status(201).json(result);
});

router.post('/logout', async (_request, response) => {
  await updateDb((db) => {
    db.session = {
      currentUserId: null,
      lastLoginAt: null,
      provider: null
    };
  });
  response.status(204).send();
});

router.patch('/users/:userId', async (request, response) => {
  const { userId } = request.params;
  const updates = request.body ?? {};

  const user = await updateDb((db) => {
    const existing = db.users.find((item) => item.id === userId);
    if (!existing) return null;
    Object.assign(existing, updates);
    return existing;
  });

  if (!user) {
    return notFound(response, 'user not found');
  }

  response.json(user);
});

export default router;

import { Router } from 'express';
import { badRequest, notFound } from '../lib/respond.js';
import { generateId, readDb, updateDb } from '../lib/store.js';

const router = Router();

router.get('/', async (_request, response) => {
  const db = await readDb();
  response.json({
    teams: db.organization.teams,
    permissions: db.organization.permissions,
    members: db.users
  });
});

router.post('/teams', async (request, response) => {
  const { team, agent, owner, handoff } = request.body ?? {};
  if (!team?.trim() || !agent?.trim()) {
    return badRequest(response, 'team and agent are required');
  }
  const entry = await updateDb((db) => {
    const nextTeam = {
      id: generateId('team'),
      team: team.trim(),
      agent: agent.trim(),
      owner: owner?.trim() || 'Owner',
      handoff: handoff?.trim() || 'Manual review'
    };
    db.organization.teams.push(nextTeam);
    return nextTeam;
  });
  response.status(201).json(entry);
});

router.patch('/teams/:teamId', async (request, response) => {
  const { teamId } = request.params;
  const team = await updateDb((db) => {
    const existing = db.organization.teams.find((item) => item.id === teamId);
    if (!existing) return null;
    Object.assign(existing, request.body ?? {});
    return existing;
  });
  if (!team) return notFound(response, 'team not found');
  response.json(team);
});

export default router;

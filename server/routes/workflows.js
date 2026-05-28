import { Router } from 'express';
import { badRequest, notFound } from '../lib/respond.js';
import { generateId, readDb, updateDb } from '../lib/store.js';

const router = Router();

router.get('/', async (_request, response) => {
  const db = await readDb();
  response.json(db.workflowColumns);
});

router.post('/columns', async (request, response) => {
  const { title } = request.body ?? {};
  if (!title?.trim()) {
    return badRequest(response, 'title is required');
  }
  const column = await updateDb((db) => {
    const nextColumn = { id: generateId('column'), title: title.trim(), cards: [] };
    db.workflowColumns.push(nextColumn);
    return nextColumn;
  });
  response.status(201).json(column);
});

router.patch('/columns/:columnId', async (request, response) => {
  const { columnId } = request.params;
  const column = await updateDb((db) => {
    const existing = db.workflowColumns.find((item) => item.id === columnId);
    if (!existing) return null;
    Object.assign(existing, request.body ?? {});
    return existing;
  });
  if (!column) return notFound(response, 'column not found');
  response.json(column);
});

router.delete('/columns/:columnId', async (request, response) => {
  const { columnId } = request.params;
  const removed = await updateDb((db) => {
    const before = db.workflowColumns.length;
    db.workflowColumns = db.workflowColumns.filter((item) => item.id !== columnId);
    return before !== db.workflowColumns.length;
  });
  if (!removed) return notFound(response, 'column not found');
  response.status(204).send();
});

router.post('/cards', async (request, response) => {
  const { columnId, title } = request.body ?? {};
  if (!columnId || !title?.trim()) {
    return badRequest(response, 'columnId and title are required');
  }

  const card = await updateDb((db) => {
    const column = db.workflowColumns.find((item) => item.id === columnId);
    if (!column) return null;
    const nextCard = {
      id: generateId('card'),
      title: title.trim(),
      detail: request.body.detail?.trim() || 'Custom workflow item',
      tag: request.body.tag?.trim() || 'Custom'
    };
    column.cards.push(nextCard);
    return nextCard;
  });

  if (!card) return notFound(response, 'column not found');
  response.status(201).json(card);
});

router.delete('/:columnId/cards/:cardId', async (request, response) => {
  const { columnId, cardId } = request.params;
  const removed = await updateDb((db) => {
    const column = db.workflowColumns.find((item) => item.id === columnId);
    if (!column) return false;
    const before = column.cards.length;
    column.cards = column.cards.filter((card) => card.id !== cardId);
    return before !== column.cards.length;
  });
  if (!removed) return notFound(response, 'column or card not found');
  response.status(204).send();
});

router.post('/move', async (request, response) => {
  const { sourceColumnId, targetColumnId, cardId } = request.body ?? {};
  if (!sourceColumnId || !targetColumnId || !cardId) {
    return badRequest(response, 'sourceColumnId, targetColumnId, and cardId are required');
  }

  const columns = await updateDb((db) => {
    const source = db.workflowColumns.find((column) => column.id === sourceColumnId);
    const target = db.workflowColumns.find((column) => column.id === targetColumnId);
    if (!source || !target) return null;
    const card = source.cards.find((item) => item.id === cardId);
    if (!card) return null;
    source.cards = source.cards.filter((item) => item.id !== cardId);
    target.cards.push(card);
    return db.workflowColumns;
  });

  if (!columns) return notFound(response, 'source, target, or card not found');
  response.json(columns);
});

export default router;

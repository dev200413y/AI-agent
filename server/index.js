import cors from 'cors';
import express from 'express';
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();
const port = process.env.PORT || 4000;
const dbPath = join(dirname(fileURLToPath(import.meta.url)), 'db.json');
let writeQueue = Promise.resolve();

app.use(cors());
app.use(express.json());

async function readDb() {
  return JSON.parse(await readFile(dbPath, 'utf-8'));
}

async function writeDb(db) {
  await writeFile(dbPath, `${JSON.stringify(db, null, 2)}\n`);
}

async function updateDb(mutator) {
  writeQueue = writeQueue.then(async () => {
    const db = await readDb();
    const result = await mutator(db);
    await writeDb(db);
    return result;
  });
  return writeQueue;
}

app.get('/api/health', (_request, response) => {
  response.json({ ok: true, service: 'bhasha-agent-api' });
});

app.get('/api/workflows', async (_request, response) => {
  const db = await readDb();
  response.json(db.workflowColumns);
});

app.post('/api/workflows/cards', async (request, response) => {
  const { columnId, title } = request.body;
  if (!columnId || !title?.trim()) {
    return response.status(400).json({ error: 'columnId and title are required' });
  }

  const card = await updateDb((db) => {
    const column = db.workflowColumns.find((item) => item.id === columnId);
    if (!column) return null;
    const nextCard = {
      id: `custom-${Date.now()}`,
      title: title.trim(),
      detail: 'Custom workflow item',
      tag: 'Custom'
    };
    column.cards.push(nextCard);
    return nextCard;
  });

  if (!card) return response.status(404).json({ error: 'column not found' });
  response.status(201).json(card);
});

app.delete('/api/workflows/:columnId/cards/:cardId', async (request, response) => {
  const { columnId, cardId } = request.params;
  const removed = await updateDb((db) => {
    const column = db.workflowColumns.find((item) => item.id === columnId);
    if (!column) return false;
    column.cards = column.cards.filter((card) => card.id !== cardId);
    return true;
  });
  if (!removed) return response.status(404).json({ error: 'column not found' });
  response.status(204).send();
});

app.post('/api/workflows/move', async (request, response) => {
  const { sourceColumnId, targetColumnId, cardId } = request.body;
  if (!sourceColumnId || !targetColumnId || !cardId) {
    return response.status(400).json({ error: 'sourceColumnId, targetColumnId, and cardId are required' });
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

  if (!columns) return response.status(404).json({ error: 'source, target, or card not found' });
  response.json(columns);
});

app.post('/api/calls/mock', async (request, response) => {
  const { number, agent = 'Receptionist', language = 'Hinglish' } = request.body;
  if (!number?.trim()) {
    return response.status(400).json({ error: 'number is required' });
  }

  const call = await updateDb((db) => {
    const nextCall = {
      id: `call-${Date.now()}`,
      number: number.trim(),
      agent,
      language,
      status: 'queued',
      createdAt: new Date().toISOString()
    };
    db.calls.unshift(nextCall);
    return nextCall;
  });
  response.status(201).json(call);
});

app.listen(port, () => {
  console.log(`BhashaAgent API running on http://localhost:${port}`);
});

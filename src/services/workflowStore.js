import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  setDoc,
  updateDoc,
  writeBatch
} from 'firebase/firestore';
import { workflowColumns } from '../data/workspace';
import { db, useFirebase } from './firebaseClient';

const API_BASE = 'http://localhost:4000/api';
const WORKSPACE_ID = 'demo-workspace';

function workflowRef() {
  return collection(db, 'workspaces', WORKSPACE_ID, 'workflowColumns');
}

function cardRef(columnId) {
  return collection(db, 'workspaces', WORKSPACE_ID, 'workflowColumns', columnId, 'cards');
}

async function seedFirestoreIfEmpty() {
  const snapshot = await getDocs(workflowRef());
  if (!snapshot.empty) return;

  const batch = writeBatch(db);
  workflowColumns.forEach((column, index) => {
    batch.set(doc(workflowRef(), column.id), { title: column.title, order: index });
    column.cards.forEach((card, cardIndex) => {
      batch.set(doc(cardRef(column.id), card.id), { ...card, order: cardIndex });
    });
  });
  await batch.commit();
}

export async function loadWorkflows() {
  if (!useFirebase) {
    const response = await fetch(`${API_BASE}/workflows`);
    if (!response.ok) throw new Error('Workflow load failed');
    return response.json();
  }

  await seedFirestoreIfEmpty();
  const columnsSnapshot = await getDocs(query(workflowRef(), orderBy('order')));
  const columns = await Promise.all(columnsSnapshot.docs.map(async (columnDoc) => {
    const cardsSnapshot = await getDocs(query(cardRef(columnDoc.id), orderBy('order')));
    return {
      id: columnDoc.id,
      title: columnDoc.data().title,
      cards: cardsSnapshot.docs.map((cardDoc) => ({
        id: cardDoc.id,
        title: cardDoc.data().title,
        detail: cardDoc.data().detail,
        tag: cardDoc.data().tag
      }))
    };
  }));
  return columns;
}

export async function createWorkflowCard(columnId, title, currentCount = 0) {
  if (!useFirebase) {
    const response = await fetch(`${API_BASE}/workflows/cards`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ columnId, title })
    });
    if (!response.ok) throw new Error('Card create failed');
    return response.json();
  }

  const card = {
    id: `custom-${Date.now()}`,
    title: title.trim(),
    detail: 'Custom workflow item',
    tag: 'Custom',
    order: currentCount
  };
  await setDoc(doc(cardRef(columnId), card.id), card);
  return card;
}

export async function deleteWorkflowCard(columnId, cardId) {
  if (!useFirebase) {
    const response = await fetch(`${API_BASE}/workflows/${columnId}/cards/${cardId}`, { method: 'DELETE' });
    if (!response.ok && response.status !== 204) throw new Error('Card delete failed');
    return;
  }

  await deleteDoc(doc(cardRef(columnId), cardId));
}

export async function moveWorkflowCard(sourceColumnId, targetColumnId, card, targetCount = 0) {
  if (!useFirebase) {
    const response = await fetch(`${API_BASE}/workflows/move`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sourceColumnId, targetColumnId, cardId: card.id })
    });
    if (!response.ok) throw new Error('Card move failed');
    return response.json();
  }

  const batch = writeBatch(db);
  batch.delete(doc(cardRef(sourceColumnId), card.id));
  batch.set(doc(cardRef(targetColumnId), card.id), { ...card, order: targetCount });
  await batch.commit();
  return null;
}

export async function updateWorkflowCard(columnId, cardId, updates) {
  if (!useFirebase) return;
  await updateDoc(doc(cardRef(columnId), cardId), updates);
}

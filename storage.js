// Simple localStorage wrapper with JSON and schema versioning
const STORAGE_KEY = 'paige_v1';
const KEY_STORAGE = 'paige_api_key';

function loadAll() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    return { ...defaultState(), ...parsed };
  } catch {
    return defaultState();
  }
}

function defaultState() {
  return {
    books: [],
    goal: 45,
    year: new Date().getFullYear(),
    createdAt: new Date().toISOString(),
  };
}

function saveAll(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function getState() {
  return loadAll();
}

export function setState(updater) {
  const current = loadAll();
  const next = typeof updater === 'function' ? updater(current) : updater;
  saveAll(next);
  return next;
}

export function getApiKey() {
  return localStorage.getItem(KEY_STORAGE) || '';
}

export function setApiKey(key) {
  if (key) localStorage.setItem(KEY_STORAGE, key);
  else localStorage.removeItem(KEY_STORAGE);
}

export function exportData() {
  return JSON.stringify(loadAll(), null, 2);
}

export function importData(jsonString) {
  const parsed = JSON.parse(jsonString);
  saveAll(parsed);
  return parsed;
}

export function wipeAll() {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(KEY_STORAGE);
}

// Book lifecycle helpers
export function addBook(bookData) {
  return setState(s => ({
    ...s,
    books: [
      ...s.books,
      {
        id: crypto.randomUUID(),
        ...bookData,
        status: 'reading',
        createdAt: new Date().toISOString(),
        preConversation: [],
        postConversation: [],
        finishedAt: null,
        rating: null,
        moodTags: [],
        recommendFor: '',
        themes: [],
      }
    ]
  }));
}

export function updateBook(id, patch) {
  return setState(s => ({
    ...s,
    books: s.books.map(b => b.id === id ? { ...b, ...patch } : b)
  }));
}

export function deleteBook(id) {
  return setState(s => ({
    ...s,
    books: s.books.filter(b => b.id !== id)
  }));
}

export function getBook(id) {
  return loadAll().books.find(b => b.id === id);
}

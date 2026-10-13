// Minimaler In-Memory-Ersatz für die Firestore-Funktionen, die der Server nutzt.
// Tests greifen so nie auf eine echte Datenbank zu.

function createFakeFirestore() {
  const collections = new Map();

  function col(name) {
    if (!collections.has(name)) collections.set(name, new Map());
    return collections.get(name);
  }

  function docRef(collectionName, id) {
    return {
      id,
      async get() {
        const data = col(collectionName).get(id);
        return {
          id,
          exists: data !== undefined,
          data: () => (data === undefined ? undefined : structuredClone(data)),
          ref: docRef(collectionName, id),
        };
      },
      async set(value) {
        col(collectionName).set(id, structuredClone(value));
      },
      async update(value) {
        const existing = col(collectionName).get(id);
        if (existing === undefined) {
          const err = new Error(`5 NOT_FOUND: No document to update: ${collectionName}/${id}`);
          err.code = 5;
          throw err;
        }
        Object.assign(existing, structuredClone(value));
      },
      async delete() {
        col(collectionName).delete(id);
      },
    };
  }

  function query(collectionName, filters = [], max) {
    return {
      where(field, op, value) {
        if (op !== '==') throw new Error(`Fake Firestore unterstützt nur '==' (nicht '${op}')`);
        return query(collectionName, [...filters, [field, value]], max);
      },
      limit(n) {
        return query(collectionName, filters, n);
      },
      async get() {
        let rows = [...col(collectionName).entries()]
          .filter(([, data]) => filters.every(([field, value]) => data[field] === value));
        if (max !== undefined) rows = rows.slice(0, max);
        const docs = rows.map(([id, data]) => ({
          id,
          exists: true,
          data: () => structuredClone(data),
          ref: docRef(collectionName, id),
        }));
        return { empty: docs.length === 0, size: docs.length, docs, forEach: fn => docs.forEach(fn) };
      },
    };
  }

  return {
    collection(name) {
      return { doc: id => docRef(name, id), ...query(name) };
    },
    batch() {
      const ops = [];
      return {
        update(ref, value) { ops.push(() => ref.update(value)); },
        delete(ref) { ops.push(() => ref.delete()); },
        async commit() { for (const op of ops) await op(); },
      };
    },
    // Testhilfen
    _seed(collectionName, id, data) {
      if (data === undefined) col(collectionName).delete(id);
      else col(collectionName).set(id, structuredClone(data));
    },
    _read(collectionName, id) { return structuredClone(col(collectionName).get(id)); },
    _reset() { collections.clear(); },
  };
}

module.exports = { createFakeFirestore };

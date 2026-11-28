import {
  doc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';

const VISITOR_DOC_PATH = 'stats/visitors';

/**
 * Connects in real time to Cloud Firestore `/stats/visitors`:
 * - Subscribes via `onSnapshot` for live updates across all visitors (1, 2, 3, 4...)
 * - Atomically increments the counter on visit using `runTransaction` so counts never race or drop to 0
 */
export function subscribeAndTrackVisitors(
  onCountUpdate: (count: number, isLive: boolean) => void,
  onError?: (err: Error) => void
): () => void {
  const visitorRef = doc(db, 'stats', 'visitors');
  let highestSeenCount = 0;

  // 1. Real-time Firestore listener
  const unsubscribe = onSnapshot(
    visitorRef,
    (snapshot) => {
      if (snapshot.exists()) {
        const rawCount = snapshot.data()?.count;
        if (typeof rawCount === 'number' && Number.isFinite(rawCount) && rawCount >= 1) {
          highestSeenCount = Math.max(highestSeenCount, Math.floor(rawCount));
          onCountUpdate(highestSeenCount, true);
        }
      }
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, VISITOR_DOC_PATH);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );

  // 2. Atomic monotonic +1 increment on page visit (never starts at 0)
  void (async () => {
    try {
      const nextCount = await runTransaction(db, async (tx) => {
        const snap = await tx.get(visitorRef);
        if (!snap.exists()) {
          tx.set(visitorRef, {
            count: 1,
            updatedAt: serverTimestamp(),
          });
          return 1;
        }
        const current = snap.data()?.count;
        const safeCurrent =
          typeof current === 'number' && Number.isFinite(current) && current >= 1
            ? Math.floor(current)
            : 1;
        const updated = safeCurrent + 1;
        tx.update(visitorRef, {
          count: updated,
          updatedAt: serverTimestamp(),
        });
        return updated;
      });

      highestSeenCount = Math.max(highestSeenCount, nextCount);
      onCountUpdate(highestSeenCount, true);
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.WRITE, VISITOR_DOC_PATH);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  })();

  return unsubscribe;
}

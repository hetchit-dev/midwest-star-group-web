import { useEffect, useState } from 'react';
import {
  collection,
  getDocs,
  query,
  where,
  getFirestore,
} from 'firebase/firestore';
import { app } from '../../firebase-config';

const db = getFirestore(app);

/**
 * Read-only access to the trainings assigned to a single employee.
 *
 * `user-trainings` holds one doc per user, { userId, trainings: [...] }.
 * Two things vary in the wild, so both are handled here:
 *
 *  - the owner field is queried as both `userId` and `uid`, the same way
 *    EmployeeDetail queries user-earnings, because the mobile app may have
 *    written either name.
 *  - the `trainings` array holds training *titles* when written by the admin
 *    web app, but entries are also resolved by doc id or `{ id, title }`
 *    object so a differently-shaped write still renders.
 *
 * Firestore is queried directly rather than through useFirebase because that
 * hook swallows every error and returns [], which makes a permission failure
 * indistinguishable from "nothing assigned". Here the error reaches the UI.
 */
const useEmployeeTrainings = (uid) => {
  const [trainings, setTrainings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!uid) {
      setTrainings([]);
      setIsLoading(false);
      return;
    }

    const fetchTrainings = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const [catalogSnap, byUserIdSnap, byUidSnap] = await Promise.all([
          getDocs(collection(db, 'trainings')),
          getDocs(
            query(collection(db, 'user-trainings'), where('userId', '==', uid)),
          ),
          getDocs(
            query(collection(db, 'user-trainings'), where('uid', '==', uid)),
          ),
        ]);

        const catalog = catalogSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

        // Merge the two owner-field queries, deduplicating by doc id
        const docMap = new Map();
        [...byUserIdSnap.docs, ...byUidSnap.docs].forEach((d) =>
          docMap.set(d.id, d.data()),
        );

        const assigned = Array.from(docMap.values()).flatMap((d) =>
          Array.isArray(d.trainings) ? d.trainings : [],
        );

        const resolved = assigned.map((entry) => {
          // Entry may be a title string, a training doc id, or { id, title }
          const title = typeof entry === 'string' ? entry : entry?.title;
          const entryId = typeof entry === 'string' ? entry : entry?.id;

          const match = catalog.find(
            (t) => t.title === title || t.id === entryId,
          );

          return {
            id: match?.id ?? entryId ?? title,
            title: match?.title ?? title ?? 'Untitled training',
            description: match?.description ?? '',
          };
        });

        // Same training assigned twice shouldn't render twice
        const seen = new Set();
        setTrainings(
          resolved.filter((t) => {
            if (seen.has(t.id)) return false;
            seen.add(t.id);
            return true;
          }),
        );

        if (docMap.size === 0) {
          console.info(
            '[useEmployeeTrainings] no user-trainings doc matched uid',
            uid,
          );
        }
      } catch (err) {
        console.error('[useEmployeeTrainings] failed to load trainings', err);
        setError(err);
        setTrainings([]);
      }

      setIsLoading(false);
    };

    fetchTrainings();
  }, [uid]);

  return { trainings, isLoading, error };
};

export default useEmployeeTrainings;

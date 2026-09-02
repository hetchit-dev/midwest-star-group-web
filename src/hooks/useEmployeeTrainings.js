import { useEffect, useState } from 'react';
import useFirebase from './useFirebase';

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
 * An entry with no catalog match is still listed, just without a description.
 */
const useEmployeeTrainings = (uid) => {
  const {
    collections,
    queries,
    buildWhere,
    queryDataInCollection,
    getAllDataFromCollection,
  } = useFirebase();

  const [trainings, setTrainings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTrainings = async () => {
    if (!uid) {
      setTrainings([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const [catalog, docsByUserId, docsByUid] = await Promise.all([
        getAllDataFromCollection(collections.trainings),
        queryDataInCollection(
          collections.userTrainings,
          buildWhere('userId', queries.equalTo, uid),
        ),
        queryDataInCollection(
          collections.userTrainings,
          buildWhere('uid', queries.equalTo, uid),
        ),
      ]);

      // Merge the two owner-field queries, deduplicating by doc id
      const docMap = new Map();
      [...(docsByUserId || []), ...(docsByUid || [])].forEach((d) =>
        docMap.set(d.id, d),
      );
      const userTrainingDocs = Array.from(docMap.values());

      const assigned = userTrainingDocs.flatMap((d) =>
        Array.isArray(d.trainings) ? d.trainings : [],
      );

      const resolved = assigned.map((entry) => {
        // Entry may be a title string, a training doc id, or { id, title }
        const title = typeof entry === 'string' ? entry : entry?.title;
        const entryId = typeof entry === 'string' ? entry : entry?.id;

        const match = (catalog || []).find(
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

      if (userTrainingDocs.length === 0) {
        console.info(
          '[useEmployeeTrainings] no user-trainings doc found for uid',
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

  useEffect(() => {
    fetchTrainings();
  }, [uid]);

  return {
    trainings,
    isLoading,
    error,
    fetchTrainings,
  };
};

export default useEmployeeTrainings;

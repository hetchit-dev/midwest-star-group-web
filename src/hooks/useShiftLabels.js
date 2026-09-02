import { useEffect, useState } from 'react';
import useFirebase from './useFirebase';

/**
 * Read-only access to the `shift-labels` collection, used by the shift
 * dialogs so labels can be attached to default and custom shifts.
 * The Shift Labels admin screen owns the create/update/delete side.
 */
const useShiftLabels = () => {
  const { collections, getAllDataFromCollection } = useFirebase();

  const [shiftLabels, setShiftLabels] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchShiftLabels = async () => {
    setIsLoading(true);

    try {
      const data = await getAllDataFromCollection(collections.shiftLabels);
      const sorted = [...data].sort((a, b) =>
        (a.title || '').localeCompare(b.title || ''),
      );
      setShiftLabels(sorted);
    } catch (err) {
      console.error(err);
      setShiftLabels([]);
    }

    setIsLoading(false);
  };

  useEffect(() => {
    fetchShiftLabels();
  }, []);

  return {
    shiftLabels,
    isLoading,
    fetchShiftLabels,
  };
};

export default useShiftLabels;

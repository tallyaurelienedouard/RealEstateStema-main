import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';

// Loads the data each time the screen is shown.
export default function useFocusLoader(loader) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      try {
        setError(null);
        setData(await loader());
      } catch (e) {
        setError(e.message ?? 'Could not load data.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [loader]
  );

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  return { data, loading, refreshing, error, reload: () => load(true) };
}

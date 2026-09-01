import { useCallback, useEffect, useRef, useState } from 'react';
import api, { errorMessage } from './api';

/**
 * Fetches `url` whenever it (or `params`) changes and exposes the usual
 * loading / error / reload triple. Stale responses are dropped so quick
 * pagination clicks cannot render out of order.
 */
export default function useApi(url, params) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const requestId = useRef(0);

  const key = JSON.stringify(params ?? null);

  const load = useCallback(async () => {
    const id = requestId.current + 1;
    requestId.current = id;
    setLoading(true);
    setError('');
    try {
      const res = await api.get(url, { params: params ?? undefined });
      if (requestId.current === id) setData(res.data);
    } catch (err) {
      if (requestId.current === id) setError(errorMessage(err));
    } finally {
      if (requestId.current === id) setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, key]);

  useEffect(() => {
    load();
  }, [load]);

  return { data, loading, error, reload: load, setData };
}

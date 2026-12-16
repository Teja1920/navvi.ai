import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';

export function useProject(id) {
  const [project, setProject] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const { project } = await api.get(`/projects/${id}`);
      setProject(project);
      setError(null);
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  }, [id]);
  useEffect(() => { reload(); }, [reload]);
  return { project, setProject, error, loading, reload };
}

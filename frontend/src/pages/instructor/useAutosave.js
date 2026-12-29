import { useEffect, useRef } from 'react';

// Never retry a stale write on a newer revision. A real edit or a deliberate
// retry is required after a rejected autosave, including validation failures.
export default function useAutosave(enabled, value, commit) {
  const last = useRef(null),
    action = useRef(commit);
  action.current = commit;
  useEffect(() => {
    if (!enabled) return;
    if (last.current === value) return;
    const t = setTimeout(() => {
      last.current = value;
      action.current();
    }, 1600);
    return () => clearTimeout(t);
  }, [enabled, value]);
}

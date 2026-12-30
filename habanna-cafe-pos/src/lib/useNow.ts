import { useEffect, useState } from 'react';

/** Hora actual, refrescada cada 20 s: mantiene al día los minutos de espera y el cambio de fecha. */
export function useNow() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 20_000);
    return () => clearInterval(id);
  }, []);
  return now;
}

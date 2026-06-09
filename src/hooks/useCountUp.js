import { useEffect, useState } from 'react';

/**
 * Hook animasi counter — angka naik dari 0 ke target.
 * @param {number} target - Angka tujuan
 * @param {number} duration - Durasi animasi dalam ms (default 1200)
 * @param {boolean} start - Mulai animasi jika true
 */
const useCountUp = (target, duration = 1200, start = true) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!start || target === 0) return;

    let startTime = null;
    const from = 0;

    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      // Easing: ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(from + (target - from) * eased));
      if (progress < 1) requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
  }, [target, duration, start]);

  return count;
};

export default useCountUp;

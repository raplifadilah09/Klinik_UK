import { useEffect, useRef, useState } from 'react';

/**
 * Hook untuk mendeteksi apakah elemen sudah masuk viewport.
 * Digunakan untuk memicu animasi saat scroll.
 */
const useInView = (options = {}) => {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          // Unobserve setelah pertama kali tampil (animasi cukup sekali)
          if (options.once !== false) observer.unobserve(el);
        }
      },
      { threshold: options.threshold || 0.15, ...options }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { ref, inView };
};

export default useInView;

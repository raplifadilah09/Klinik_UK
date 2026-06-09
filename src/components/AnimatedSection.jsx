import React from 'react';
import useInView from '../hooks/useInView';

/**
 * Wrapper yang memicu animasi CSS saat elemen masuk viewport.
 *
 * Props:
 *  - animation: 'fade-in-up' | 'fade-in' | 'slide-in-left' | 'slide-in-right' | 'scale-in'
 *  - delay: '0' | '100' | '200' | '300' | '400' | '500' (ms)
 *  - className: tambahan kelas
 */
const delayMap = {
  0:   'delay-[0ms]',
  100: 'delay-[100ms]',
  150: 'delay-[150ms]',
  200: 'delay-[200ms]',
  300: 'delay-[300ms]',
  400: 'delay-[400ms]',
  500: 'delay-[500ms]',
  600: 'delay-[600ms]',
  700: 'delay-[700ms]',
};

const AnimatedSection = ({
  children,
  animation = 'fade-in-up',
  delay = 0,
  className = '',
  threshold = 0.12,
}) => {
  const { ref, inView } = useInView({ threshold });

  return (
    <div
      ref={ref}
      className={`
        transition-all
        ${inView
          ? `animate-${animation} opacity-100 ${delayMap[delay] || ''}`
          : 'opacity-0'
        }
        ${className}
      `}
    >
      {children}
    </div>
  );
};

export default AnimatedSection;

import { useEffect } from 'react';
import { useMotionValue, useTransform, animate } from 'framer-motion';

export function useCountUp(target: number, duration: number = 2) {
  const count = useMotionValue(0);
  const rounded = useTransform(count, Math.round);

  useEffect(() => {
    const animation = animate(count, target, { duration });
    return animation.stop;
  }, [count, target, duration]);

  return rounded;
}

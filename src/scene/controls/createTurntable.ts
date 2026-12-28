const RADIANS_PER_PIXEL = 0.009;

/** Обертання вази рукою з інерцією */
export const createTurntable = () => {
  let angle = 0;
  let velocity = 0;
  let handX: number | null = null;

  return {
    getAngle: () => angle,
    isHeld: () => handX !== null,

    grab: (x: number) => {
      handX = x;
      velocity = 0;
    },
    move: (x: number) => {
      if (handX === null) return;
      velocity = (x - handX) * RADIANS_PER_PIXEL;
      angle += velocity;
      handX = x;
    },
    release: () => {
      handX = null;
    },
    /** Повертає відлік, коли черепки перебудували під нове місце удару */
    shift: (radians: number) => {
      angle += radians;
      velocity = 0;
    },

    update: (deltaTime: number) => {
      if (handX === null) {
        angle += velocity;
        velocity *= Math.exp(-deltaTime * 3.2);
      }
      angle -= Math.PI * 2 * Math.round(angle / (Math.PI * 2));
    },
  };
};

export type Turntable = ReturnType<typeof createTurntable>;

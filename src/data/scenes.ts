/** Порядок екранів. Прогрес сторінки рахується в екранах: 1.5 — середина печі */
export const SCENES = ['shelf', 'kiln', 'details', 'parts', 'order'] as const;

export type SceneName = (typeof SCENES)[number];

export const getSceneIndex = (name: SceneName) => SCENES.indexOf(name);

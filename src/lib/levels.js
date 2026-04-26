export const LEVELS = [
  { level: 1, name: 'Neuling',          nameEn: 'Novice',           minXp: 0    },
  { level: 2, name: 'Anfänger',         nameEn: 'Beginner',         minXp: 100  },
  { level: 3, name: 'Sprachlerner',     nameEn: 'Language Learner', minXp: 250  },
  { level: 4, name: 'Fortgeschrittener',nameEn: 'Intermediate',     minXp: 500  },
  { level: 5, name: 'Könner',           nameEn: 'Competent',        minXp: 1000 },
  { level: 6, name: 'Meister',          nameEn: 'Master',           minXp: 2000 },
];

export function getLevel(xp) {
  let cur = LEVELS[0], nxt = LEVELS[1];
  for (let i = 0; i < LEVELS.length; i++) if (xp >= LEVELS[i].minXp) { cur = LEVELS[i]; nxt = LEVELS[i + 1] || null; }
  return { current: cur, next: nxt };
}

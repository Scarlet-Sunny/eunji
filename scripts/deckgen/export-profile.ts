// profile.ts → JSON (deckgen 생성기가 읽는다). 사용: npx vite-node scripts/deckgen/export-profile.ts
import { writeFileSync, mkdirSync } from 'node:fs';
import * as P from '../../src/data/profile';
mkdirSync('build/deckgen', { recursive: true });
writeFileSync('build/deckgen/profile.json', JSON.stringify(P, null, 1));
console.log('profile.json');

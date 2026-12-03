import fs from 'fs';

export type ApiAuth = { token: string; company: string };

export function apiAuth(): ApiAuth {
  return JSON.parse(fs.readFileSync('playwright/.auth/api.json', 'utf-8'));
}
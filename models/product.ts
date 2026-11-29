import { uniqueStamp } from './unique';

export type NewProduct = { name: string; code: string; price: number; cost: number };

export function newProduct(): NewProduct {
  const stamp = uniqueStamp();
  return { name: `AUTO-API-${stamp}`, code: `5${stamp.slice(-8)}`, price: 150, cost: 100 };
}
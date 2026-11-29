import { uniqueStamp } from './unique';

export type NewCustomer = { name: string; phone: string };

export function newCustomer(prefix = 'AUTO'): NewCustomer {
  const stamp = uniqueStamp();
  return { name: `${prefix}-${stamp}`, phone: `5${stamp.slice(-8)}` };
}
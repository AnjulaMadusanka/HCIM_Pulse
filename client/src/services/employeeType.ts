import { GET, request } from '@/api/adapter';

export async function query() {
  return await request('api/employee-types', GET, {}, {});
}
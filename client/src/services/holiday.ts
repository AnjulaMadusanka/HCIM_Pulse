import { GET, DELETE, POST, PUT, request } from '@/api/adapter';

export async function query(payload: any) {
  return await request('api/holidays', GET, {}, payload);
}

export async function create(payload: any) {
  return await request('api/holidays', POST, payload, {});
}

export async function update(payload: any) {
  const { id } = payload;
  return await request(`api/holidays/${id}`, PUT, payload, {});
}

export async function deleteHoliday(payload: any) {
  const { id } = payload;
  return await request(`api/holidays/${id}`, DELETE, payload, {});
}

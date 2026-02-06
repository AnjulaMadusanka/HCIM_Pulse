import { GET, DELETE, POST, PUT, request } from '@/api/adapter';

export async function query(payload: any) {
  return await request('api/leaves', GET, {}, payload);
}

export async function create(payload: any) {
  return await request('api/leaves', POST, payload, {});
}

export async function update(payload: any) {
  const { id } = payload;
  return await request(`api/leaves/${id}`, PUT, payload, {});
}

export async function deleteLeave(payload: any) {
  const { id } = payload;
  return await request(`api/leaves/${id}`, DELETE, payload, {});
}

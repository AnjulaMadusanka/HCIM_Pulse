import { GET, DELETE, POST, PUT, request } from '@/api/adapter';

export async function query(payload) {
  return await request('api/targets', GET, {}, payload);
}

export async function create(payload: any) {
  return await request('api/targets', POST, payload, {});
}

export async function update(payload: any) {
  const { id } = payload;
  return await request(`api/targets/${id}`, PUT, payload, {});
}

export async function deleteTarget(payload: any) {
  const { id } = payload;
  return await request(`api/targets/${id}`, DELETE, payload, {});
}

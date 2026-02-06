import { GET, DELETE, POST, PUT, request } from '@/api/adapter';

export async function query(payload) {
  return await request('api/status', GET, {}, payload);
}

export async function create(payload: any) {
  return await request('api/status', POST, payload, {});
}

export async function update(payload: any) {
  const { id } = payload;
  return await request(`api/status/${id}`, PUT, payload, {});
}

export async function deleteStatus(payload: any) {
  const { id } = payload;
  return await request(`api/status/${id}`, DELETE, payload, {});
}

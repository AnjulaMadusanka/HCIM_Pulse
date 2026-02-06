import { GET, DELETE, POST, PUT, request } from '@/api/adapter';

export async function query(payload: any) {
  return await request('api/jobs', GET, {}, payload);
}

export async function queryJobById(id: string, payload: any) {
  return await request(`api/jobs/${id}`, GET, {}, payload);
}

export async function create(payload: any) {
  return await request('api/jobs', POST, payload, {});
}

export async function update(payload: any) {
  const { id } = payload;
  return await request(`api/jobs/${id}`, PUT, payload, {});
}

export async function deleteJob(payload: any) {
  const { id } = payload;
  return await request(`api/jobs/${id}`, DELETE, payload, {});
}

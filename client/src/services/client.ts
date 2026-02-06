import { request, POST, GET, DELETE, PUT } from '@/api/adapter';

export async function fetch(payload: any) {
  return await request('api/clients', GET, {}, payload);
}

export async function create(payload: any) {
  return await request('api/clients', POST, payload, {});
}

export async function queryClients(payload: any) {
  return await request('api/clients', GET, {}, payload);
}

export async function deleteClientById(payload: any) {
  const { id: clientId } = payload;
  return await request(`api/clients/${clientId}`, DELETE, {}, {});
}

export async function updateClientById(payload: any) {
  const { id: clientId } = payload;
  return await request(`api/clients/${clientId}`, PUT, payload);
}

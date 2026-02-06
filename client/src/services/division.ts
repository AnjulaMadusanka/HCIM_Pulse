import { GET, POST, request, PUT, DELETE } from '@/api/adapter';

export async function queryDivisionList(payload:any ) {
  return await request('api/divisions', GET, {}, payload);
}

export async function createDivision(payload: any) {
  return await request(`api/divisions`, POST, payload);
}

export async function updateDivision(payload: any) {
  return await request(`api/divisions/${payload.id}`, PUT, payload);
}

export async function deleteDivision(payload: any) {
  return await request(`api/divisions/${payload.id}`, DELETE, payload);
}
export async function query() {
  return await request('api/divisions', GET, {}, {});
};
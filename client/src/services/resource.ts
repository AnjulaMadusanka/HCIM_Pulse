import { request, POST, GET, DELETE, PUT } from '@/api/adapter';

export async function create(payload: any) {
  return await request('api/resources', POST, payload, {});
}

export async function queryResource(payload: any) {
  return await request('api/resources', GET, {}, payload);
}

export async function queryResourceById(id: string, payload: any) {
  return await request(`api/resources/${id}`, GET, {}, payload);
}

export async function deleteResourceById(payload: any) {
  const { id: resourceId } = payload;
  return await request(`api/resources/${resourceId}`, DELETE, payload,{});
}

export async function editResourceById(payload: any) {
  const { id: resourceId } = payload;
  return await request(`api/resources/${resourceId}`, PUT, payload);
}

export async function tagResources(payload: any) {
  return await request('api/resources/tag-resources', POST, payload, {});
}

export async function queryResourceAvailability(payload: any) {
  return await request('api/resources/availability', GET, {}, payload);
}

export async function resourceBulkUpload(data: any) {
  return request(`api/resources/bulk-upload`, POST, data);
}
export async function queryTimelineData(payload: any) {
  return await request('api/reports/resources/timeline', GET, {}, payload);
}

export async function validateSaveData(payload: string) {
  return request(`api/resources/validate-save-data`, POST, payload, {});
}

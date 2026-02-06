import { GET, POST, request } from '@/api/adapter';

export async function fetchSettings() {
  return await request('theme/settings', GET, {}, {});
}

export async function updateSettings(payload: any) {
  return await request('api/theme/settings', POST, payload, {});
}

export async function uploadImage(payload: any) {
  return await request('api/theme/image', POST, payload, {});
}

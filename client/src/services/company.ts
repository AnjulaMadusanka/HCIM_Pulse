import { GET, POST, request } from '@/api/adapter';

export async function fetchConfigurations(payload: any) {
  return await request('api/company/configurations', GET, {}, payload);
}

export async function upsertConfigurations(payload: any) {
  return await request('api/company/configurations', POST, payload, {});
}

export async function fetchHolidayAPICountries() {
  return await request('api/company/configurations/all-countries', GET,{},{})
}
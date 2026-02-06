import { request, GET, POST } from '@/api/adapter';

export async function getUtlizationData() {
  return await request('api/reports/resources/utilization', GET, {}, {});
}
export async function getAvailableSkills(paylaod: any) {
  return await request('api/reports/resources/skills-available', GET, {}, paylaod);
}
export async function getAvailableDivisionResources(payload: any) {
  return await request('api/reports/resources/divisions-available', GET, {}, payload);
}
export async function getAvailableLevelResources(payload: any) {
  return await request('api/reports/resources/levels-available', GET, {}, payload);
}
export async function getFutureAvailableResources(payload: any) {
  return await request('api/reports/resources/available-future', GET, {}, payload);
}
export async function getDivisionWiseAverageRate() {
  return await request('api/reports/financial/division-average-rate', GET, {}, {});
}
export async function getLevelBasedAvgRate() {
  return await request('api/reports/financial/level-average-rate', GET, {}, {});
}
export async function getRevenuVsTrgetData() {
  return await request('api/reports/financial/revenue-target', GET, {}, {});
}
export async function getResourceDataById(payload: any) {
  return await request(`api/reports/resources/job-data`, GET, {}, payload);
}
export async function getRevenuePredictionData() {
  return await request(`api/reports/financial/revenue-prediction`, GET, {}, {});
}

export async function exportReport(body: any, payload: any) {
  return await request(`api/reports/export`, POST, body, payload);
}

export async function getRevenueCost(payload: any) {
  return await request('api/reports/project-cost/charts/revenue-cost', GET, {}, payload);
}

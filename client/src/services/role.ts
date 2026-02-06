import { GET, POST, PATCH, request, PUT } from '@/api/adapter';

export async function query() {
  return await request('api/roles', GET, {}, {});
}
export async function queryRoleList() {
  return await request('api/roles', GET, {}, {});
}

export async function createRole(payload: any) {
  return await request(`api/roles`, POST, payload);
}

export async function updateRole(payload: any) {
  return await request(`api/roles/${payload.id}`, PUT, payload);
}

export async function getRoleHasPermission(roleId: string) {
  return await request(`api/role-permission/${roleId}`, GET, {});
}
export async function getPermission() {
  return await request(`api/permission-list`, GET, {});
}

export async function createRoleHasPermission(payload: any) {
  return await request(`api/role-permission`, POST, payload);
}

export async function updateRoleHasPermision(payload: any) {
  return await request(`api/role-permission`, PATCH, payload);
}

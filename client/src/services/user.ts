import { DELETE, GET, PATCH, POST, PUT, request } from '@/api/adapter';

export async function query() {
  return await request('api/users', GET, {}, {});
}
export async function queryUsers(payload: any) {
  return request(`api/users`, GET, {}, payload);
}

export async function queryById(id: string) {
  return await request(`api/users/${id}`, GET, {}, {});
}

export async function updateProfile(data: Object) {
  return await request(`api/user/profile`, PATCH, data, {});
}

export async function getProfile() {
  return await request(`api/user/profile`, GET, {}, {});
}

export async function create(payload: any) {
  return await request('api/users', POST, payload, {});
}

export async function update(payload: any) {
  const { id } = payload;
  return await request(`api/users/${id}`, PUT, payload, {});
}

export async function queryCurrent(): Promise<any> {
  return request('/api/currentUser');
}

export async function queryNotices(): Promise<any> {
  return request('/api/notices');
}

export async function queryUsersByRole(roleName: string): Promise<any> {
  return request(`api/users?roleName=${roleName}`, GET);
}

export async function uploadUserProfilePicture(id: string, data: any) {
  return request(`api/user/profile-pic`, PATCH, data);
}

export async function getUserProfilePicture(id: string) {
  return request(`api/user/profile-pic`, GET);
}

export async function changePassword(payload: any) {
  const { userId } = payload;
  return request(`api/users/${userId}/change-password`, PATCH, payload);
}

export async function checkEmail(email: string) {
  return request(`api/check-email/${email}`, GET);
}

export async function deleteUser(payload: any) {
  const { id } = payload;
  return request(`api/users/${id}`, DELETE, payload, {});
}

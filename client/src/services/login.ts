import {POST, request } from '@/api/adapter';

export type LoginParamsType = {
  email: string;
  password: string;
  mobile: string;
  captcha: string;
};

export async function login(data: any) {
  return request('api/login',
    POST,
    data,
    {}
  );
}

export async function logout() {
  return request('api/logout',
    POST,
    {},
    {}
  );
}

export async function getFakeCaptcha(mobile: string) {
  return request(`/api/login/captcha?mobile=${mobile}`);
}

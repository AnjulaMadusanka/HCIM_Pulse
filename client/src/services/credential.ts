import { PATCH, POST, request } from '@/api/adapter';

export const forgotPassword = async (data: any) => {
  return request('api/forgot-password',
    POST,
    data,
    {}
  );
}

export const resetPassword = async (data: any) => {
  return request('api/reset-password',
    PATCH,
    data,
    {}
  );
}

export const changeInitialPassword = async (data: any) => {
  return request(`api/users/${data.id}/change-initial-password`,
    PATCH,
    data,
    {}
  );
}

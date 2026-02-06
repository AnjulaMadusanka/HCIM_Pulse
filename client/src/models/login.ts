import type { Reducer, Effect } from 'umi';

import { setAuthority } from '@/utils/authority';
import { reloadAuthorized } from '@/utils/Authorized';
import { message } from 'antd';
import { login, logout } from '@/session/auth';

export type StateType = {
  status?: 'ok' | 'error';
  type?: string;
  currentAuthority?: 'admin' | 'manager';
  data: any;
  code?: number;
};

export type LoginModelType = {
  namespace: string;
  state: StateType;
  effects: {
    login: Effect;
    logout: Effect;
  };
  reducers: {
    changeLoginStatus: Reducer<StateType>;
  };
};

const Model: LoginModelType = {
  namespace: 'login',

  state: {
    status: undefined,
  },

  effects: {
    *login({ payload }, { call, put }) {
      const response = yield call(login, payload);
      yield put({
        type: 'changeLoginStatus',
        payload: response,
      });
      // Login successfully
      if (response.status === 200) {
        message.success('Login successfully');
        const { data } = response;

        localStorage.setItem(
          'profilePicThumbnail',
          JSON.stringify(data?.data?.profilePicThumbnail)
        );
        reloadAuthorized();
        if (data && data.data && data.data.user && data.data.user.isActiveAccount) {
          window.location.href = '/';
        } else {
          window.location.href = '/#/change-initial-password';
        }
        // if ()
        // const urlParams = new URL(window.location.href);
        // const params = getPageQuery();
        // let { redirect } = params as { redirect: string };
        // if (redirect) {
        //   const redirectUrlParams = new URL(redirect);
        //   if (redirectUrlParams.origin === urlParams.origin) {
        //     redirect = redirect.substr(urlParams.origin.length);
        //     if (redirect.match(/^\/.*#/)) {
        //       redirect = redirect.substr(redirect.indexOf('#') + 1);
        //     }
        //   } else {
        //     window.location.href = '/';
        //     return;
        //   }
        // }
        // history.replace(redirect || '/');
      }
    },

    async logout() {
      // const { redirect } = getPageQuery();
      await logout();
      reloadAuthorized();
      window.location.href = '/';
      // // Note: There may be security issues, please note
      // if (window.location.pathname !== '/user/login' && !redirect) {
      //   history.replace({
      //     pathname: '/user/login',
      //     search: stringify({
      //       redirect: window.location.href,
      //     }),
      //   });
      // }
    },
  },

  reducers: {
    changeLoginStatus(state, { payload }) {
      const { data } = payload.data;
      const user = payload.data && data && data.user ? data.user : {};
      const { role } = user;
      const currentAuthority = role && role.name ? role.name : '';
      setAuthority(currentAuthority);
      return {
        ...state,
        status: payload.status && payload.status === 200 ? 'ok' : 'error',
        code: payload?.status,
        message: payload?.data?.message,
        data: payload?.data?.data,
        type: payload.type,
      };
    },
  },
};

export default Model;

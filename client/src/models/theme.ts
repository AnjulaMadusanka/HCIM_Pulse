import type { Reducer, Effect } from 'umi';
import { message } from 'antd';

export type ThemeState = {
  logo: string;
  miniLogo: string;
  sideBarLogo: string;
  favicon: string;
};

export type ThemeModelType = {
  namespace: string;
  state: ThemeState;
  effects: {
    fetchLogo: Effect;
  };
  reducers: {
    updateThemeLogo: Reducer<ThemeState>;
  };
};

const Model: ThemeModelType = {
  namespace: 'theme',
  state: {
    logo: '',
    miniLogo: '',
    sideBarLogo: '',
    favicon: '',
  },

  effects: {
    *fetchLogo({ payload, onComplete }, { put }) {
      //
      yield put({
        type: 'updateThemeLogo',
        payload: {
          logo: `${REACT_APP_SERVER_HOST}/theme/static-img/logo?${Date.now()}`,
          miniLogo: `${REACT_APP_SERVER_HOST}/theme/static-img/logo-mini?${Date.now()}`,
          sideBarLogo: `${REACT_APP_SERVER_HOST}/theme/static-img/logo-side-bar?${Date.now()}`,
          favicon: `${REACT_APP_SERVER_HOST}/theme/static-img/favicon?${Date.now()}`,
        },
      });
    },
  },
  reducers: {
    updateThemeLogo(state, { payload }): ThemeState {
      const { logo, miniLogo, sideBarLogo, favicon } = payload;
      // @ts-ignore
      return { ...state, logo, miniLogo, sideBarLogo, favicon };
    },
  },
};

export default Model;

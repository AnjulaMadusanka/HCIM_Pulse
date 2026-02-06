import type { Reducer, Effect } from 'umi';
// import { history } from 'umi';

import {
  forgotPassword,
  resetPassword,
  changeInitialPassword,
} from '@/services/credential';
import { message } from 'antd';
import { logout } from '@/session/auth';

export type credentialModalStateType = {
  status?: 'ok' | 'error';
  code?: number;
  passwordResetLinkThreshould?: number;
};

export type CredentialModelType = {
  namespace: string;
  state: credentialModalStateType;
  effects: {
    forgotPassword: Effect;
    resetPassword: Effect;
    changeInitialPassword: Effect;
  };
  reducers: {
    changeCredentialStatus: Reducer<credentialModalStateType>;
  };
};

const Model: CredentialModelType = {
  namespace: 'credential',

  state: {
    status: undefined,
    code: 0,
    passwordResetLinkThreshould: 0,
  },

  effects: {
    *forgotPassword({ payload, onComplete }, { call, put }) {
      const response = yield call(forgotPassword, payload);
      yield put({
        type: 'changeCredentialStatus',
        payload: response,
      });
      // request succcessfull successfully
      if (response.status === 200) {
        message.success('Reset password link sent successfull!');
        onComplete(true)
      }
      if(response.status === 423) {
        onComplete(false)
      }
    },
    *resetPassword({ payload }, { call, put }) {
      const response = yield call(resetPassword, payload);
      yield put({
        type: 'changeCredentialStatus',
        payload: response,
      });
      // request succcessfull successfully
      if (response.status === 200) {
        message.success('Password reset successfully!');
        window.location.href = '/';
      }
    },
    *changeInitialPassword({ payload }, { call, put }) {
      const response = yield call(changeInitialPassword, payload);
      yield put({
        type: 'changeCredentialStatus',
        payload: response,
      });
      // request succcessfull successfully
      if (response.status === 200) {
        yield logout();
        window.location.href = '/';
        message.success(
          'Your password has been changed successfully. Please log in to continue !'
        );
      }
    },
  },

  reducers: {
    changeCredentialStatus(state, { payload }) {
      return {
        ...state,
        status: payload.status && payload.status === 200 ? 'ok' : 'error',
        code: payload?.status,
        message: payload?.data?.message,
        passwordResetLinkThreshould: payload?.data?.data?.passwordResetLinkThreshould,
        type: payload.type,
      };
    },
  },
};

export default Model;

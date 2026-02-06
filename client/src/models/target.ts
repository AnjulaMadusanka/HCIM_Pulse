import type { Effect, Reducer } from 'umi';

import {
  query as queryTargets,
  create as createTarget,
  update as updatTarget,
  deleteTarget,
} from '@/services/target';

import { message } from 'antd';

export type Target = {
  divisionId?: string;
  year: string;
  month: string;
  target: string;
};

export type TargetModelState = {
  targets?: Target[];
};

export type TargetModelType = {
  namespace: 'target';
  state: TargetModelState;
  effects: {
    fetch: Effect;
    create: Effect;
    update: Effect;
    delete: Effect;
  };
  reducers: {
    saveCurrentTarget: Reducer<TargetModelState>;
    saveTargets: Reducer<TargetModelState>;
    updateTargets: Reducer<TargetModelState>;
    updateModifiedTargets: Reducer<TargetModelState>;
    removeTargets: Reducer<TargetModelState>;
  };
};

const TargetModel: TargetModelType = {
  namespace: 'target',

  state: {
    targets: [],
  },

  effects: {
    *fetch({ payload }, { call, put }) {
      const callback = call(queryTargets);
      const targetResponse = yield callback;

      yield put({
        type: 'saveTargets',
        payload: targetResponse?.data?.data,
      });
    },
    *create({ payload, onComplete }, { call, put }) {
      const response = yield call(createTarget, payload);
      if (response.status === 201) {
        const { data } = response?.data;
        yield put({
          type: 'updateTargets',
          payload: data,
        });
        message.success('Target Created Successfully');
        if (onComplete) {
          onComplete();
        }
      }
    },
    *update({ payload, onComplete }, { call, put }) {
      const response = yield call(updatTarget, payload);
      if (response.status === 200) {
        const { data } = response?.data;
        yield put({
          type: 'updateModifiedTargets',
          payload: data,
        });
        message.success('Target Updated Successfully');
        if (onComplete) {
          onComplete();
        }
      }
    },
    *delete({ payload, onComplete }, { call, put }) {
      const response = yield call(deleteTarget, payload);
      if (response.status === 200) {
        const { data } = response?.data;
        yield put({
          type: 'removeTargets',
          payload: data,
        });
        message.success('Target Deleted Successfully');
      }
      if (onComplete) {
        onComplete();
      }
    },
  },

  reducers: {
    saveCurrentTarget(state, action) {
      return {
        ...state,
        currentTarget: action.payload || {},
      };
    },
    saveTargets(state, { payload }) {
      return {
        ...state,
        targets: payload,
      };
    },
    updateTargets(state, { payload }) {
      const createdTarget = payload || {};
      let targets = state && state.targets ? state.targets : [];
      targets = [...targets, createdTarget];
      return {
        ...state,
        targets,
      };
    },
    updateModifiedTargets(state, { payload }) {
      const updatedTarget = payload || {};
      const targets = state && state.targets ? state.targets : [];
      return {
        ...state,
        targets: targets.map((x: Record<string, any>) =>
          x.id === updatedTarget.id ? { ...x, ...updatedTarget } : x
        ),
      };
    },
    removeTargets(state, { payload }) {
      const { id } = payload;
      const targets = state && state.targets ? state.targets : [];
      return {
        ...state,
        targets: targets.filter((x: Record<string, any>) => x.id !== id),
      };
    },
  },
};

export default TargetModel;

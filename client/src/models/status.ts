import type { Effect, Reducer } from 'umi';

import {
  query as queryStatus,
  create as createStatus,
  update as updatStatus,
  deleteStatus,
} from '@/services/status';

import { message } from 'antd';

export type Status = {
  status?: string;
  description: string;
  colorCode: string;
};

export type StatusModelState = {
  statusList?: Status[];
};

export type StatusModelType = {
  namespace: 'status';
  state: StatusModelState;
  effects: {
    fetch: Effect;
    create: Effect;
    update: Effect;
    delete: Effect;
  };
  reducers: {
    saveCurrentStatus: Reducer<StatusModelState>;
    saveStatus: Reducer<StatusModelState>;
    updateStatus: Reducer<StatusModelState>;
    updateModifiedStatus: Reducer<StatusModelState>;
    removeStatus: Reducer<StatusModelState>;
  };
};

const StatusModel: StatusModelType = {
  namespace: 'status',
  state: {
    statusList: [],
  },
  effects: {
    *fetch({ payload }, { call, put }) {
      const callback = call(queryStatus);
      const statusResponse = yield callback;
      yield put({
        type: 'saveStatus',
        payload: statusResponse?.data?.data,
      });
    },
    *create({ payload, onComplete }, { call, put }) {
      const response = yield call(createStatus, payload);
      if (response.status === 201) {
        const { data } = response?.data;
        yield put({
          type: 'updateStatus',
          payload: data,
        });
        message.success('Status Created Successfully');
        if (onComplete) {
          onComplete();
        }
      }
    },
    *update({ payload, onComplete }, { call, put }) {
      const response = yield call(updatStatus, payload);
      if (response.status === 200) {
        const { data } = response?.data;
        yield put({
          type: 'updateModifiedStatus',
          payload: data,
        });
        message.success('Status Updated Successfully');
        if (onComplete) {
          onComplete();
        }
      }
    },
    *delete({ payload, onComplete }, { call, put }) {
      const response = yield call(deleteStatus, payload);
      if (response.status === 200) {
        const { data } = response?.data;
        yield put({
          type: 'removeStatus',
          payload: data,
        });
        message.success('Status Deleted Successfully');
      }
      if (onComplete) {
        onComplete();
      }
    },
  },

  reducers: {
    saveCurrentStatus(state, action) {
      return {
        ...state,
        currentStatus: action.payload || {},
      };
    },
    saveStatus(state, { payload }) {
      return {
        ...state,
        statusList: payload,
      };
    },
    updateStatus(state, { payload }) {
      const createdStatus = payload || {};
      let statusList = state && state.statusList ? state.statusList : [];
      statusList = [...statusList, createdStatus];
      return {
        ...state,
        statusList,
      };
    },
    updateModifiedStatus(state, { payload }) {
      const updatedStatus = payload || {};
      const statusList = state && state.statusList ? state.statusList : [];
      return {
        ...state,
        statusList: statusList.map((x: Record<string, any>) =>
          x.id === updatedStatus.id ? { ...x, ...updatedStatus } : x
        ),
      };
    },
    removeStatus(state, { payload }) {
      const { id } = payload;
      const statusList = state && state.statusList ? state.statusList : [];
      return {
        ...state,
        statusList: statusList.filter((x: Record<string, any>) => x.id !== id),
      };
    },
  },
};

export default StatusModel;

import type { Effect, Reducer } from 'umi';

import {
  query as queryLeaves,
  create as createLeave,
  update as updatLeaves,
  deleteLeave,
} from '@/services/leave';

import { message } from 'antd';

export type Leave = {
  id?: string;
  startDate: number;
  endDate: number;
  resourceId: string;
  description: string;
};

export type LeaveModelState = {
  currentLeave?: Leave | {};
  leaves?: Leave[];
};

export type LeaveModelType = {
  namespace: 'leave';
  state: LeaveModelState;
  effects: {
    fetch: Effect;
    create: Effect;
    update: Effect;
    delete: Effect;
  };
  reducers: {
    saveLeaves: Reducer<LeaveModelState>;
    updateLeaves: Reducer<LeaveModelState>;
    updateModifiedLeave: Reducer<LeaveModelState>;
    removeLeave: Reducer<LeaveModelState>;
    updateResource: Reducer<LeaveModelState>;
  };
};

const LeaveModel: LeaveModelType = {
  namespace: 'leave',
  state: {
    currentLeave: {},
    leaves: [],
  },
  effects: {
    *fetch({ payload }, { call, put }) {
      const callback = call(queryLeaves, payload);
      const leaveResponse = yield callback;
      yield put({
        type: 'saveLeaves',
        payload: leaveResponse?.data?.data,
      });
    },
    *create({ payload, onComplete }, { call, put }) {
      const response = yield call(createLeave, payload);
      if (response.status === 201) {
        const { data } = response?.data;
        yield put({
          type: 'updateLeaves',
          payload: data,
        });
        yield put({
          type: 'resource/updateLeaveOfCurrentResource',
          payload: data,
        });
        message.success('Leave Created Successfully');
        if (onComplete) {
          onComplete(true);
        }
      } else {
        onComplete(false);
      }
    },
    *update({ payload, onComplete }, { call, put }) {
      const response = yield call(updatLeaves, payload);
      if (response.status === 200) {
        const { data } = response?.data;
        yield put({
          type: 'updateModifiedLeave',
          payload: data,
        });
        yield put({
          type: 'resource/updateLeaveOfCurrentResource',
          payload: data,
        });
        message.success('Leave Updated Successfully');
        if (onComplete) {
          onComplete(true);
        }
      } else {
        onComplete(false);
      }
    },
    *delete({ payload, onComplete }, { call, put }) {
      const response = yield call(deleteLeave, payload);
      if (response.status === 200) {
        const { data } = response?.data;
        yield put({
          type: 'removeLeave',
          payload: data,
        });
        yield put({
          type: 'resource/removeLeaveOfCurrentResource',
          payload: data,
        });
        message.success('Leave Deleted Successfully');
      }
      if (onComplete) {
        onComplete();
      }
    },
  },

  reducers: {
    saveLeaves(state, { payload }) {
      return {
        ...state,
        leaves: payload,
      };
    },
    updateLeaves(state, { payload }) {
      const createdLeave = payload || {};
      let leaves = state && state.leaves ? state.leaves : [];
      leaves = [...leaves, createdLeave];
      return {
        ...state,
        leaves,
      };
    },
    updateModifiedLeave(state, { payload }) {
      const updatedLeave = payload || {};
      const leaves = state && state.leaves ? state.leaves : [];
      return {
        ...state,
        leaves: leaves.map((x: Record<string, any>) =>
          x.id === updatedLeave.id ? { ...x, ...updatedLeave } : x
        ),
      };
    },
    removeLeave(state, { payload }) {
      const { id } = payload;
      const leaves = state && state.leaves ? state.leaves : [];
      return {
        ...state,
        leaves: leaves.filter((x: Record<string, any>) => x.id !== id),
      };
    },
    updateResource(state, { payload }) {
      const updatedResource = payload || {};
      const leaves = state && state.leaves ? state.leaves : [];
      return {
        ...state,
        leaves: leaves.map((leave: Leave) =>
          leave.resourceId === updatedResource.id
            ? { ...leave, resource: updatedResource }
            : leave
        ),
      };
    },
  },
};

export default LeaveModel;

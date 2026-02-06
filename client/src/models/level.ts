import { Effect, Reducer } from 'umi';
import {
  createLevel,
  updateLevels,
  deleteLevelById,
  query as queryLevelList,
} from '@/services/levels';
import { message } from 'antd';

export type LevelModelState = {
  levels?: any[];
  levelList?: any[];
  levelWiseResData?: any[];
};
export type LevelModelType = {
  namespace: 'level';
  state: LevelModelState;
  effects: {
    create: Effect;
    update: Effect;
    delete: Effect;
    fetchLevelList: Effect;
  };
  reducers: {
    updateLevels: Reducer<LevelModelState>;
    saveLevels: Reducer<LevelModelState>;
    saveLevelLsit: Reducer<LevelModelState>;
  };
};

const LevelModel: LevelModelType = {
  namespace: 'level',
  state: {
    levels: [],
    levelList: [],
  },

  effects: {
    *create({ payload, onComplete }, { call, put }) {
      const response = yield call(createLevel, payload);
      if (response.status === 201) {
        const { data } = response?.data;
        yield put({
          type: 'updateLevels',
          payload: data,
        });
        message.success('Level Created Successfully');
        if (onComplete) {
          onComplete();
        }
      }
    },
    *update({ payload, onComplete }, { call, put }) {
      const response = yield call(updateLevels, payload);
      if (response.status === 201) {
        const { updatedLevel } = response.data;
        yield put({
          type: 'updateLevels',
          payload: updatedLevel,
        });
        message.success('Level Updated Successfully');
        if (onComplete) {
          onComplete();
        }
      }
    },
    *delete({ payload, onComplete }, { call, put }) {
      const res = yield call(deleteLevelById, payload);
      if (res.status === 200) {
        message.success('Level Deleted Successfully');
      }
      if (onComplete) {
        onComplete();
      }
    },
    *fetchLevelList(_, { call, put }) {
      const res = yield call(queryLevelList);
      if (res.status === 200) {
        const { data } = res.data;
        yield put({
          type: 'saveLevelLsit',
          payload: data,
        });
      }
    },
  },

  reducers: {
    updateLevels(state, { payload }) {
      const createdLevel = payload || {};
      let levels = state && state.levels ? state.levels : [];
      levels = [...levels, createdLevel];
      return {
        ...state,
        levels,
      };
    },
    saveLevels(state, { payload }) {
      return {
        ...state,
        levels: payload,
      };
    },
    saveLevelLsit(state, { payload }) {
      return {
        ...state,
        levelList: payload,
      };
    },
  },
};

export default LevelModel;

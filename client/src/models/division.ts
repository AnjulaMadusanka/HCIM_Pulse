import { Effect, Reducer } from 'umi';
import {
  createDivision,
  queryDivisionList,
  updateDivision,
  deleteDivision,
  query as getAllDivsions,
} from '@/services/division';
import { message } from 'antd';

export type Division = {
  id: number;
  name: string;
};

export type DivisionModelState = {
  divisions: {
    result: Division[];
    total: number;
  };
};

export type DivisionModelType = {
  namespace: 'division';
  state: DivisionModelState;
  effects: {
    fetch: Effect;
    update: Effect;
    create: Effect;
    fetchAll: Effect;
    delete: Effect;
  };
  reducers: {
    saveDivisionList: Reducer<DivisionModelState>;
    editDivisionList: Reducer<DivisionModelState>;
  };
};

const DivisionModel: DivisionModelType = {
  namespace: 'division',

  state: {
    divisions: {
      result: [],
      total: 0,
    },
  },

  effects: {
    *fetch({ payload }, { call, put }) {
      try {
        const response = yield call(queryDivisionList, payload);
        const { data } = response.data;
        if (response.status == 200) {
          yield put({
            type: 'saveDivisionList',
            payload: data,
          });
        }
      } catch (error: any) {
        message.error(error.message);
      }
    },
    *update({ payload, onComplete }, { call, put }) {
      try {
        const response = yield call(updateDivision, payload);
        const { data } = response.data;
        if (response.status == 200) {
          message.success('Division Updated Successfully');
          yield put({
            type: 'editDivisionList',
            payload: data,
          });
          if (onComplete) {
            onComplete();
          }
        }
      } catch (error: any) {
        message.error(error.message);
      }
    },
    *create({ payload, onComplete }, { call, put }) {
      try {
        const response = yield call(createDivision, payload);
        const { data } = response.data;
        if (response.status == 201) {
          message.success('Division Created Successfully');
          onComplete();
          yield put({
            type: 'saveDivisionList',
            payload: data,
          });
        }
      } catch (error: any) {
        message.error(error.message);
      }
    },
    *fetchAll({ _ }, { call, put }) {
      try {
        const response = yield call(getAllDivsions);
        const { data } = response.data;
        if (response.status == 200) {
          yield put({
            type: 'saveDivisionList',
            payload: data,
          });
        }
      } catch (error: any) {
        message.error(error.message);
      }
    },
    *delete({ payload, onComplete }, { call, put }) {
      try {
        const response = yield call(deleteDivision, payload);

        if (response.status == 200) {
          message.success('Division Deleted Successfully');
          onComplete();
        }
      } catch (error) {
        message.error(error.message);
      }
    },
  },

  reducers: {
    saveDivisionList(state, { payload }) {
      return {
        ...state,
        divisions: payload,
      };
    },
    editDivisionList(state, { payload }) {
      const currentDivisions =
        state &&
        state.divisions.result.map((div: any) => {
          if (div.id == payload.id) {
            return payload;
          }
          return div;
        });

      return {
        ...state,
        divisions: {
          result: currentDivisions,
          total: state?.divisions.total,
        },
      };
    },
  },
};

export default DivisionModel;

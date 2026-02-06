import type { Effect, Reducer } from 'umi';

import {
  query as queryHolidays,
  create as createHoliday,
  update as updatHoliday,
  deleteHoliday,
} from '@/services/holiday';

import { message } from 'antd';

export type Holiday = {
  title?: string;
  startDate: string;
  endDate: string;
  description: string;
};

export type HolidayModelState = {
  holidays?: Holiday[];
  publicHolidays?: Holiday[];
};

export type HolidayModelType = {
  namespace: 'holiday';
  state: HolidayModelState;
  effects: {
    fetch: Effect;
    fetchPublicHolidays: Effect;
    create: Effect;
    update: Effect;
    delete: Effect;
  };
  reducers: {
    saveCurrentHoliday: Reducer<HolidayModelState>;
    savePublicHolidays: Reducer<HolidayModelState>;
    saveHolidays: Reducer<HolidayModelState>;
    updateHolidays: Reducer<HolidayModelState>;
    updateModifiedHolidays: Reducer<HolidayModelState>;
    removeHoliday: Reducer<HolidayModelState>;
  };
};

const HolidayModel: HolidayModelType = {
  namespace: 'holiday',

  state: {
    holidays: [],
    publicHolidays: [],
  },

  effects: {
    *fetch({ payload }, { call, put }) {
      const callback = call(queryHolidays, payload);
      const holidayResponse = yield callback;

      yield put({
        type: 'saveHolidays',
        payload: holidayResponse?.data?.data,
      });
    },
    *fetchPublicHolidays({ payload }, { call, put }) {
      const queryOptions = {
        ...payload,
        params: { holidayType: 'public' },
      };
      const callback = call(queryHolidays, queryOptions);
      const holidayResponse = yield callback;

      yield put({
        type: 'savePublicHolidays',
        payload: holidayResponse?.data?.data,
      });
    },
    *create({ payload, onComplete }, { call, put }) {
      const response = yield call(createHoliday, payload);
      if (response.status === 201) {
        const { data } = response?.data;
        yield put({
          type: 'updateHolidays',
          payload: data,
        });
        message.success('Holiday Created Successfully');
        if (onComplete) {
          onComplete();
        }
      }
    },
    *update({ payload, onComplete }, { call, put }) {
      const response = yield call(updatHoliday, payload);
      if (response.status === 200) {
        const { data } = response?.data;
        yield put({
          type: 'updateModifiedHolidays',
          payload: data,
        });
        message.success('Holiday Updated Successfully');
        if (onComplete) {
          onComplete();
        }
      }
    },
    *delete({ payload, onComplete }, { call, put }) {
      const response = yield call(deleteHoliday, payload);
      if (response.status === 200) {
        const { data } = response?.data;
        yield put({
          type: 'removeHoliday',
          payload: data,
        });
        message.success('Holiday Deleted Successfully');
        if (onComplete) {
          onComplete();
        }
      }
    },
  },

  reducers: {
    saveCurrentHoliday(state, action) {
      return {
        ...state,
        currentHoliday: action.payload || {},
      };
    },
    saveHolidays(state, { payload }) {
      return {
        ...state,
        holidays: payload?.length ? payload : [],
      };
    },
    savePublicHolidays(state, { payload }) {
      return {
        ...state,
        publicHolidays: payload?.length ? payload : [],
      };
    },
    updateHolidays(state, { payload }) {
      const createdHoliday = payload || {};
      let holidays = state && state.holidays ? state.holidays : [];
      holidays = [...holidays, createdHoliday];
      return {
        ...state,
        holidays,
      };
    },
    updateModifiedHolidays(state, { payload }) {
      const updatedHoliday = payload || {};
      const holidays = state && state.holidays ? state.holidays : [];
      return {
        ...state,
        holidays: holidays.map((x: Record<string, any>) =>
          x.id === updatedHoliday.id ? { ...x, ...updatedHoliday } : x
        ),
      };
    },
    removeHoliday(state, { payload }) {
      const { id } = payload;
      const holidays = state && state.holidays ? state.holidays : [];
      return {
        ...state,
        holidays: holidays.filter((x: Record<string, any>) => x.id !== id),
      };
    },
  },
};

export default HolidayModel;

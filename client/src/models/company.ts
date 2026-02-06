import type { Effect, Reducer } from 'umi';

import { fetchConfigurations, upsertConfigurations,fetchHolidayAPICountries } from '@/services/company';

import { message } from 'antd';

export type CompanyConfigurations = {
  title?: string;
  startDate: string;
  endDate: string;
  description: string;
};

export type CompanyModelState = {
  configurations?: any;
  allCountryList?: any[];
};

export type CompanyModelType = {
  namespace: 'company';
  state: CompanyModelState;
  effects: {
    fetch: Effect;
    upsert: Effect;
    fetchAllCountryList:Effect;
    updateReturnDateConfi: Effect;
  };
  reducers: {
    saveConfigurations: Reducer<CompanyModelState>;
    saveAllCountryList: Reducer<CompanyModelState>;
  };
};

const CompanyModel: CompanyModelType = {
  namespace: 'company',

  state: {
    configurations: [],
    allCountryList: [],
  },

  effects: {
    *fetch({ payload, onComplete }, { call, put }) {
      const callback = call(fetchConfigurations);
      const company = yield callback;
      yield put({
        type: 'saveConfigurations',
        payload: company?.data?.data,
      });
      if (onComplete) {
        onComplete();
      }
    },
    *upsert({ payload, onComplete }, { call, put }) {
      const response = yield call(upsertConfigurations, payload);
      if (response.status === 201) {
        const { data } = response?.data;
        yield put({
          type: 'saveConfigurations',
          payload: data,
        });
        message.success('Updated Successfully');
      }
      if (onComplete) {
        onComplete();
      }
    },
    *fetchAllCountryList({payload}, {call, put}) {
      const response = yield call(fetchHolidayAPICountries);
      if(response.status === 200) {
        const { data } = response?.data;
        yield put({
          type: "saveAllCountryList",
          payload: data
        })
      }
    },
    *updateReturnDateConfi({ payload }, { call, put }) {
      const response = yield call(upsertConfigurations, payload);
      if (response.status === 201) {
        const { data } = response?.data;
        yield put({
          type: 'saveConfigurations',
          payload: data,
        });
        message.success('Updated Successfully');
      }
    },
  },

  reducers: {
    saveConfigurations(state, { payload }) {
      const data = payload || {};
      let configurations = state && state.configurations ? state.configurations : {};
      configurations = { ...configurations, ...data };
      return {
        ...state,
        configurations,
      };
    },
    saveAllCountryList(state,{ payload }) {
      return {
        ...state,
        allCountryList: payload
      }
    }
  },
};

export default CompanyModel;

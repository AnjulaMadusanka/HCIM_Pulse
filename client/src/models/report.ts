import type { Effect, Job, Leave, Reducer, Resource } from 'umi';
import {
  getUtlizationData,
  getAvailableSkills,
  getAvailableDivisionResources,
  getAvailableLevelResources,
  getFutureAvailableResources,
  getDivisionWiseAverageRate,
  getLevelBasedAvgRate,
  getRevenuVsTrgetData,
  getResourceDataById,
  getRevenuePredictionData,
  getRevenueCost,
} from '@/services/report';
import { queryTimelineData } from '@/services/resource';

export type resourceTimelineData = {
  resources: Resource[];
  jobs: Job[];
  leaves: Leave[];
};

type revenueCostType = {
  name: string;
  month: string;
  value: number;
};

export type ReportModelState = {
  utlizationData?: any[];
  availableSkills?: any[];
  availableDivisionResources?: any[];
  availableLevelResources?: any[];
  avialbleFutreResources?: any[];
  divisionAvgRate?: any[];
  levelBasedAvgRate?: any[];
  revenueVsTargetData?: any[];
  resJobData?: any[];
  resourceTimelineData?: resourceTimelineData;
  revenuePredictionData?: any[];
  revenueCostData?: revenueCostType[];
};

export type ReportModelType = {
  namespace: 'report';
  state: ReportModelState;
  effects: {
    fetchUtilizationData: Effect;
    fetchAvailableResourceSkills: Effect;
    fetchAvailableDivisonResources: Effect;
    fetchAvailableLevelResources: Effect;
    fetchAvailableFutureResources: Effect;
    fetchDivisionWiseAvgRate: Effect;
    fetchLevelBasedAvgRate: Effect;
    fetchRevenuVsTargetData: Effect;
    fetchResJobData: Effect;
    fetchResourceTimelineData: Effect;
    fetchRevenuePredictionData: Effect;
    fetchRevenueCostData: Effect;
  };
  reducers: {
    saveUtlizationData: Reducer<ReportModelState>;
    saveAvailableSkills: Reducer<ReportModelState>;
    saveAvailableDivisionResources: Reducer<ReportModelState>;
    saveAvailableLevelResources: Reducer<ReportModelState>;
    saveAvailableFutureResources: Reducer<ReportModelState>;
    saveDivisionAvgRate: Reducer<ReportModelState>;
    saveLevelBasedAvgRate: Reducer<ReportModelState>;
    saveRevenueVsTargetData: Reducer<ReportModelState>;
    saveResourceJobDataList: Reducer<ReportModelState>;
    saveTimelineData: Reducer<ReportModelState>;
    saveRevenuePredictionData: Reducer<ReportModelState>;
    saveRevenueCostData: Reducer<ReportModelState>;
  };
};

const SKillModel: ReportModelType = {
  namespace: 'report',
  state: {
    utlizationData: [],
    availableSkills: [],
    availableDivisionResources: [],
    availableLevelResources: [],
    avialbleFutreResources: [],
    divisionAvgRate: [],
    levelBasedAvgRate: [],
    revenueVsTargetData: [],
    resJobData: [],
    resourceTimelineData: {
      resources: [],
      jobs: [],
      leaves: [],
    },
    revenuePredictionData: [],
    revenueCostData: [],
  },
  effects: {
    *fetchUtilizationData(_, { call, put }) {
      const res = yield call(getUtlizationData);
      if (res.status === 200) {
        const { data } = res.data;
        yield put({
          type: 'saveUtlizationData',
          payload: data,
        });
      }
    },
    *fetchAvailableResourceSkills({ payload }, { call, put }) {
      const res = yield call(getAvailableSkills, payload);
      if (res.status === 200) {
        const { data } = res.data;
        yield put({
          type: 'saveAvailableSkills',
          payload: data,
        });
      }
    },
    *fetchAvailableDivisonResources({ payload }, { call, put }) {
      const res = yield call(getAvailableDivisionResources, payload);
      if (res.status === 200) {
        const { data } = res.data;
        yield put({
          type: 'saveAvailableDivisionResources',
          payload: data,
        });
      }
    },
    *fetchAvailableLevelResources({ payload }, { call, put }) {
      const res = yield call(getAvailableLevelResources, payload);
      if (res.status === 200) {
        const { data } = res.data;
        yield put({
          type: 'saveAvailableLevelResources',
          payload: data,
        });
      }
    },
    *fetchAvailableFutureResources({ payload }, { call, put }) {
      const res = yield call(getFutureAvailableResources, payload);
      if (res.status === 200) {
        const { data } = res.data;
        yield put({
          type: 'saveAvailableFutureResources',
          payload: data,
        });
      }
    },
    *fetchDivisionWiseAvgRate(_, { call, put }) {
      const res = yield call(getDivisionWiseAverageRate);
      if (res.status === 200) {
        const { data } = res.data;
        yield put({
          type: 'saveDivisionAvgRate',
          payload: data,
        });
      }
    },
    *fetchLevelBasedAvgRate(_, { call, put }) {
      const res = yield call(getLevelBasedAvgRate);
      if (res.status === 200) {
        const { data } = res.data;
        yield put({
          type: 'saveLevelBasedAvgRate',
          payload: data,
        });
      }
    },
    *fetchRevenuVsTargetData(_, { call, put }) {
      const res = yield call(getRevenuVsTrgetData);
      if (res.status === 200) {
        const { data } = res.data;
        yield put({
          type: 'saveRevenueVsTargetData',
          payload: data,
        });
      }
    },
    *fetchResJobData({ payload, onComplete }, { call, put }) {
      const response = yield call(getResourceDataById, payload);
      if (response.status === 200) {
        yield put({
          type: 'saveResourceJobDataList',
          payload: response?.data?.data,
        });
        onComplete(true);
      }
      onComplete(false);
    },
    *fetchResourceTimelineData({ payload }, { call, put }) {
      const res = yield call(queryTimelineData, payload);
      if (res.status === 200) {
        const { data } = res.data;
        yield put({
          type: 'saveTimelineData',
          payload: data,
        });
      }
    },
    *fetchRevenuePredictionData(_, { call, put }) {
      const res = yield call(getRevenuePredictionData);
      if (res.status === 200) {
        const { data } = res?.data;
        yield put({
          type: 'saveRevenuePredictionData',
          payload: data,
        });
      }
    },
    *fetchRevenueCostData({ payload, onComplete }, { call, put }) {
      const response = yield call(getRevenueCost, payload);
      const { data } = response?.data;
      if (response.status === 200) {
        yield put({
          type: 'saveRevenueCostData',
          payload: data,
        });

        if (onComplete) {
          onComplete();
        }
      }
    },
  },
  reducers: {
    saveUtlizationData(state, { payload }) {
      return {
        ...state,
        utlizationData: payload,
      };
    },
    saveAvailableSkills(state, { payload }) {
      return {
        ...state,
        availableSkills: payload,
      };
    },
    saveAvailableDivisionResources(state, { payload }) {
      return {
        ...state,
        availableDivisionResources: payload,
      };
    },
    saveAvailableLevelResources(state, { payload }) {
      return {
        ...state,
        availableLevelResources: payload,
      };
    },
    saveAvailableFutureResources(state, { payload }) {
      return {
        ...state,
        avialbleFutreResources: payload,
      };
    },
    saveDivisionAvgRate(state, { payload }) {
      return {
        ...state,
        divisionAvgRate: payload,
      };
    },
    saveLevelBasedAvgRate(state, { payload }) {
      return {
        ...state,
        levelBasedAvgRate: payload,
      };
    },
    saveRevenueVsTargetData(state, { payload }) {
      return {
        ...state,
        revenueVsTargetData: payload,
      };
    },
    saveResourceJobDataList(state, { payload }) {
      return {
        ...state,
        resJobData: payload,
      };
    },
    saveTimelineData(state, { payload }) {
      return {
        ...state,
        resourceTimelineData: payload,
      };
    },
    saveRevenuePredictionData(state, { payload }) {
      return {
        ...state,
        revenuePredictionData: payload,
      };
    },
    saveRevenueCostData(state, { payload }) {
      return {
        ...state,
        revenueCostData: payload,
      };
    },
  },
};

export default SKillModel;

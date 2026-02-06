import type { Effect, Reducer } from 'umi';

import {
  query as queryJobs,
  create as createJob,
  update as updatJobs,
  deleteJob,
  queryJobById,
} from '@/services/job';

import { message } from 'antd';

export type Job = {
  id?: string;
  clientId: string;
  accountManagerId: string;
  rate: string;
  startDate: number;
  endDate: number;
  interviewDate: number;
  resourceId: string;
  returnPercentage: number;
  skills: any[];
  statusId: string;
};

export type JobModelState = {
  currentJob?: Job | {};
  jobs?: Job[];
};

export type JobModelType = {
  namespace: 'job';
  state: JobModelState;
  effects: {
    fetch: Effect;
    fetchById: Effect;
    create: Effect;
    update: Effect;
    delete: Effect;
  };
  reducers: {
    saveCurrentJob: Reducer<JobModelState>;
    saveJobs: Reducer<JobModelState>;
    updateJobs: Reducer<JobModelState>;
    updateModifiedJob: Reducer<JobModelState>;
    removeJob: Reducer<JobModelState>;
  };
};

const JobModel: JobModelType = {
  namespace: 'job',
  state: {
    currentJob: {},
    jobs: [],
  },
  effects: {
    *fetch({ payload }, { call, put }) {
      const callback = call(queryJobs, payload);
      const jobResponse = yield callback;

      yield put({
        type: 'saveJobs',
        payload: jobResponse?.data?.data,
      });
    },
    *fetchById({ id, payload }, { call, put }) {
      const callback = call(queryJobById, id, payload);
      const jobeResponse = yield callback;
      yield put({
        type: 'saveCurrentJob',
        payload: jobeResponse?.data?.data,
      });
    },
    *create({ payload, onComplete }, { call, put }) {
      const response = yield call(createJob, payload);
      if (response.status === 201) {
        const { data } = response?.data;
        yield put({
          type: 'updateJobs',
          payload: data,
        });
        yield put({
          type: 'resource/addJobToCurrentResource',
          payload: data,
        });
        yield put({
          type: 'resource/updateJobsOfReturnSummary',
          payload: data,
        });
        message.success('Job Created Successfully');
        if (onComplete) {
          onComplete(true);
        }
      } else {
        onComplete(false);
      }
    },
    *update({ payload, onComplete }, { call, put }) {
      const response = yield call(updatJobs, payload);
      if (response.status === 200) {
        const { data } = response?.data;
        yield put({
          type: 'updateModifiedJob',
          payload: data,
        });
        yield put({
          type: 'resource/updateJobOfCurrentResource',
          payload: data,
        });
        yield put({
          type: 'resource/updateJobsOfReturnSummary',
          payload: data,
        });
        yield put({
          type: 'resource/updateJobsOfAvailableResources',
          payload: data,
        });
        message.success('Job Updated Successfully');
        if (onComplete) {
          onComplete(true);
        }
      } else {
        onComplete(false);
      }
    },
    *delete({ payload, onComplete }, { call, put }) {
      const response = yield call(deleteJob, payload);
      if (response.status === 200) {
        const { data } = response?.data;
        yield put({
          type: 'removeJob',
          payload: data,
        });
        message.success('Job Deleted Successfully');
      }
      if (onComplete) {
        onComplete(true);
      }
    },
  },

  reducers: {
    saveCurrentJob(state, action) {
      return {
        ...state,
        currentJob: action.payload || {},
      };
    },
    saveJobs(state, { payload }) {
      return {
        ...state,
        jobs: payload,
      };
    },
    updateJobs(state, { payload }) {
      const createdJob = payload || {};
      let jobs = state && state.jobs ? state.jobs : [];
      jobs = [...jobs, createdJob];
      return {
        ...state,
        jobs,
      };
    },
    updateModifiedJob(state, { payload }) {
      const updatedJob = payload || {};
      const jobs = state && state.jobs ? state.jobs : [];
      return {
        ...state,
        jobs: jobs.map((x: Record<string, any>) =>
          x.id === updatedJob.id ? { ...x, ...updatedJob } : x
        ),
      };
    },
    removeJob(state, { payload }) {
      const { id } = payload;
      const jobs = state && state.jobs ? state.jobs : [];
      return {
        ...state,
        jobs: jobs.filter((x: Record<string, any>) => x.id !== id),
      };
    },
  },
};

export default JobModel;

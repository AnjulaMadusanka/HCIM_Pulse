import type { Reducer, Effect, Leave, Job, Skill } from 'umi';
import {
  create as createResource,
  deleteResourceById,
  editResourceById,
  tagResources,
  queryResource,
  queryResourceById,
  queryResourceAvailability,
  resourceBulkUpload,
  validateSaveData,
} from '@/services/resource';
import { message } from 'antd';
import moment from 'moment';
import { inRange } from 'lodash';

export type Resource = {
  id?: string;
  employee_code: string;
  name: string;
  divisionId: string;
  levelId: string;
  location: string;
  address: string;
  email: string;
  phoneNo: string;
  costPerDay: number;
  isNewResource: boolean;
  recruitementDate: number;
  leaves: Leave[];
  jobs: Job[];
  skills: Skill[];
};

export type ResourceModelState = {
  currentResource?: Resource[] | {};
  resources?: Resource[];
  leaves?: Leave[];
  returnSummary?: any[];
  availableResources?: Resource[];
};

export type ResourceModelType = {
  namespace: 'resource';
  state: ResourceModelState;
  effects: {
    fetch: Effect;
    fetchById: Effect;
    create: Effect;
    delete: Effect;
    update: Effect;
    tagResources: Effect;
    fetchResourceReturnSummary: Effect;
    fetchAvailableResources: Effect;
    resourceBulkUpload: Effect;
    validateSaveData: Effect;
  };
  reducers: {
    saveCurrentResource: Reducer<ResourceModelState>;
    updateCurrentResource: Reducer<ResourceModelState>;
    updateResources: Reducer<ResourceModelState>;
    saveResources: Reducer<ResourceModelState>;
    saveResourceReturnSummary: Reducer<ResourceModelState>;
    saveAvailableResources: Reducer<ResourceModelState>;
    updateJobOfCurrentResource: Reducer<ResourceModelState>;
    updateLeaveOfCurrentResource: Reducer<ResourceModelState>;
    removeLeaveOfCurrentResource: Reducer<ResourceModelState>;
    addJobToCurrentResource: Reducer<ResourceModelState>;
    addJobToReturnSummary: Reducer<ResourceModelState>;
    updateJobsOfReturnSummary: Reducer<ResourceModelState>;
    updateResourceOfReturnSummary: Reducer<ResourceModelState>;
    updateResourceOfAvailableResource: Reducer<ResourceModelState>;
    updateJobsOfAvailableResources: Reducer<ResourceModelState>;
  };
};

const ResourceModel: ResourceModelType = {
  namespace: 'resource',
  state: {
    currentResource: {},
    resources: [],
    returnSummary: [],
  },
  effects: {
    *fetch({ payload, onComplete }, { call, put }) {
      const callback = call(queryResource, payload);
      const response = yield callback;
      if (response.status === 200) {
        const { data } = response?.data;
        yield put({
          type: 'saveResources',
          payload: data,
        });
      }
      if (onComplete) {
        onComplete();
      }
    },
    *fetchById({ id, payload }, { call, put }) {
      const callback = call(queryResourceById, id, payload);
      const resourceResponse = yield callback;
      yield put({
        type: 'saveCurrentResource',
        payload: resourceResponse?.data?.data,
      });
    },
    *create({ payload, onComplete }, { call, put }) {
      const response = yield call(createResource, payload);
      if (response.status === 201) {
        const { data } = response?.data;
        yield put({
          type: 'updateResources',
          payload: data,
        });
        message.success('Resource Created Successfully');
        if (onComplete) {
          onComplete();
        }
      }
    },
    *delete({ payload, onComplete }, { call, put }) {
      const response = yield call(deleteResourceById, payload);
      if (response.status === 200) {
        message.success('Resource Deleted Successfully');
      }
      if (onComplete) {
        onComplete();
      }
    },
    *update({ payload, onComplete }, { call, put }) {
      const response = yield call(editResourceById, payload);
      if (response.status === 200) {
        const { data } = response?.data;
        yield put({
          type: 'updateResources',
          payload: data,
        });
        yield put({
          type: 'resource/updateCurrentResource',
          payload: data,
        });
        yield put({
          type: 'resource/updateResourceOfReturnSummary',
          payload: data,
        });
        yield put({
          type: 'resource/updateResourceOfAvailableResource',
          payload: data,
        });
        yield put({
          type: 'leave/updateResource',
          payload: data,
        });
        message.success(response?.data?.message);
        if (onComplete) {
          onComplete();
        }
      }
    },
    *tagResources({ payload, onComplete }, { call, put }) {
      const response = yield call(tagResources, payload);
      if (response.status === 201) {
        message.success('Resource Tagged Successfully');
      }
      if (onComplete) {
        onComplete();
      }
    },
    *fetchResourceReturnSummary({ payload }, { call, put }) {
      const callback = call(queryResourceAvailability, payload);
      const resourceResponse = yield callback;
      yield put({
        type: 'saveResourceReturnSummary',
        payload: resourceResponse?.data?.data,
      });
    },
    *fetchAvailableResources({ payload }, { call, put }) {
      const callback = call(queryResourceAvailability, payload);
      const resourceResponse = yield callback;
      /* TODO: add new endpoint to this */
      const resourceData = resourceResponse?.data?.data || [];
      yield put({
        type: 'saveAvailableResources',
        payload: resourceData,
      });
    },
    *resourceBulkUpload({ payload, onComplete }, { call }) {
      try {
        const { data } = payload;
        const response = yield call(resourceBulkUpload, data);
        if (response.status === 200) {
          message.success(response.data.message);
        }
        onComplete(response.data);
      } catch (error) {
        message.error(error.message);
      }
    },
    *validateSaveData({ payload, onComplete }, { call, put }) {
      try {
        const response = yield call(validateSaveData, payload);

        if (response.status === 200) {
          const { data } = response.data;
          if (onComplete) {
            onComplete(data);
          }
        }
      } catch (error) {
        message.error(error.message);
      }
    },
  },
  reducers: {
    updateResources(state, { payload }) {
      const createdResource = payload || {};
      let resources = state && state.resources ? state.resources : [];
      resources = [...resources, createdResource];
      return {
        ...state,
        resources,
      };
    },
    saveResources(state, { payload }) {
      return {
        ...state,
        resources: payload,
      };
    },
    saveCurrentResource(state, { payload }) {
      return {
        ...state,
        currentResource: payload,
      };
    },
    updateCurrentResource(state, { payload }) {
      let currentResource = state && state.currentResource ? state.currentResource : {};
      return {
        ...state,
        currentResource: { ...currentResource, ...payload },
      };
    },
    addJobToCurrentResource(state, { payload }) {
      const createdJob: any = payload || {};
      const currentResource: Record<string, any> =
        state && state.currentResource ? state.currentResource : {};
      const currentResourceJobs = currentResource?.resourceJobs || [];
      currentResourceJobs.push({ ...createdJob?.jobResource, job: createdJob });
      return {
        ...state,
        currentResource: { ...currentResource, resourceJobs: currentResourceJobs },
      };
    },
    updateJobOfCurrentResource(state, { payload }) {
      const updatedJob = payload || {};
      const currentResource: Record<string, any> =
        state && state.currentResource ? state.currentResource : {};
      const updated = currentResource?.resourceJobs?.map(
        (resourceJob: Record<string, any>) => {
          return resourceJob.jobId === updatedJob.id
            ? { ...resourceJob, job: { ...resourceJob.job, ...updatedJob } }
            : resourceJob;
        }
      );
      return {
        ...state,
        currentResource: { ...currentResource, resourceJobs: updated },
      };
    },
    updateLeaveOfCurrentResource(state, { payload }) {
      const updatedLeave = payload || {};
      const currentResource: Record<string, any> =
        state && state.currentResource ? state.currentResource : {};
      const currentLeaves = currentResource?.leaves || [];
      const updated = [
        ...currentLeaves.filter(
          (leave: Record<string, any>) => leave.id !== updatedLeave.id
        ),
        { ...updatedLeave },
      ];

      return {
        ...state,
        currentResource: { ...currentResource, leaves: updated },
      };
    },
    removeLeaveOfCurrentResource(state, { payload }) {
      const deletedLeave = payload || {};
      const currentResource: Record<string, any> =
        state && state.currentResource ? state.currentResource : {};
      const currentLeaves = currentResource?.leaves || [];

      const updated = currentLeaves.filter(
        (leave: Record<string, any>) => leave.id !== deletedLeave.id
      );

      return {
        ...state,
        currentResource: { ...currentResource, leaves: updated },
      };
    },
    addJobToReturnSummary(state, { payload }) {
      const createdJob: any = payload || {};
      const returnSummary: any[] = state?.returnSummary || [];
      const updated = returnSummary.map((element: any) => {
        return element.id === createdJob?.jobResource?.resourceId
          ? { ...element, jobs: [...element?.jobs, createdJob] }
          : element;
      });
      return {
        ...state,
        returnSummary: updated,
      };
    },
    updateJobsOfReturnSummary(state, { payload }) {
      const updatedJob: any = payload || {};
      const returnSummary: any[] = state?.returnSummary || [];

      const updated = returnSummary.map((element: any) => {
        return element.id === updatedJob?.jobResource?.resourceId
          ? {
              ...element,
              jobs: [
                ...element?.jobs?.filter(
                  (job: Record<string, any>) => job.id !== updatedJob.id
                ),
                { ...updatedJob },
              ],
            }
          : element;
      });
      return {
        ...state,
        returnSummary: updated,
      };
    },
    updateJobsOfAvailableResources(state, { payload }) {
      const updatedJob: any = payload || {};
      const availableResources: any[] = state?.availableResources || [];
      const from = moment().startOf('days').unix();
      // const to = moment().add(60, 'days').unix();
      const updated = availableResources
        .map((element: any) => {
          return element.id === updatedJob?.jobResource?.resourceId
            ? {
                ...element,
                jobs: [
                  ...element?.jobs?.filter(
                    (job: Record<string, any>) => job.id !== updatedJob.id
                  ),
                  { ...updatedJob },
                ],
              }
            : element;
        })
        .filter((resource: any) => {
          /* TODO: add new endpoint to this */
          const jobs = resource?.jobs || [];
          if (!jobs?.length) {
            return { ...resource.dataValues, isAvailable: true };
          }
          const unavailable = jobs.find((job: any) => {
            return inRange(from, job.startDate, job.endDate);
            // inRange(to, job.startDate, job.endDate)
          });
          return { ...resource.dataValues, isAvailable: !unavailable };
          // if (unavailable) {
          //   return false;
          // } else {
          //   return true;
          // }
        });
      return {
        ...state,
        availableResources: updated,
      };
    },
    updateResourceOfReturnSummary(state, { payload }) {
      const updatedResource: any = payload || {};
      const returnSummary: any[] = state?.returnSummary || [];
      const updated = returnSummary.map((element: any) => {
        return element.id === updatedResource.id
          ? { ...element, ...updatedResource }
          : element;
      });
      return {
        ...state,
        returnSummary: updated,
      };
    },
    updateResourceOfAvailableResource(state, { payload }) {
      const updatedResource: any = payload || {};
      const availableResources: any[] = state?.availableResources || [];
      const updated = availableResources.map((element: any) => {
        return element.id === updatedResource.id
          ? { ...element, ...updatedResource }
          : element;
      });
      return {
        ...state,
        availableResources: updated,
      };
    },
    saveResourceReturnSummary(state, { payload }) {
      return {
        ...state,
        returnSummary: payload,
      };
    },
    saveAvailableResources(state, { payload }) {
      return {
        ...state,
        availableResources: payload,
      };
    },
  },
};

export default ResourceModel;

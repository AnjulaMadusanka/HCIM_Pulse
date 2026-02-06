import { Effect, Reducer } from 'umi';
import {
  fetch as fetchClients,
  create as createClient,
  deleteClientById,
  updateClientById,
} from '@/services/client';
import { message } from 'antd';

export type ClientModelState = {
  clients?: any[];
};

export type ClientModelType = {
  namespace: 'client';
  state: ClientModelState;
  effects: {
    fetch: Effect;
    create: Effect;
    delete: Effect;
    update: Effect;
  };
  reducers: {
    saveClients: Reducer<ClientModelState>;
    updateClients: Reducer<ClientModelState>;
  };
};

const ClientModel: ClientModelType = {
  namespace: 'client',
  state: {
    clients: [],
  },
  effects: {
    *fetch({ payload }, { call, put }) {
      const callback = call(fetchClients);
      const response = yield callback;
      yield put({
        type: 'saveClients',
        payload: response?.data?.data,
      });
    },
    *create({ payload, onComplete }, { call, put }) {
      try {
        const response = yield call(createClient, payload);
        if (response.status === 201) {
          const { data } = response?.data;
          yield put({
            type: 'updateClients',
            payload: data,
          });
          message.success('Client Created Successfully');
          if (onComplete) {
            onComplete();
          }
        }
      } catch (error) {
        message.error(error.message);
      }
    },
    *delete({ payload, onComplete }, { call, put }) {
      try {
        const res = yield call(deleteClientById, payload);
        if (res.status === 200) {
          message.success('Client Deleted Succcessfully');
        }
        if (onComplete) {
          onComplete();
        }
      } catch (error) {
        message.error(error.message);
      }
    },
    *update({ payload, onComplete }, { call, put }) {
      try {
        const response = yield call(updateClientById, payload);
        if (response.status === 200) {
          const { updatedClient } = response?.data;
          yield put({
            type: 'updateClients',
            payload: updatedClient,
          });
          message.success('Client Updated Successfully');
          if (onComplete) {
            onComplete();
          }
        }
      } catch (error) {
        message.error(error.message);
      }
    },
  },
  reducers: {
    saveClients(state, { payload }) {
      return {
        ...state,
        clients: payload,
      };
    },
    updateClients(state, { payload }) {
      const createdClient = payload || {};
      let clients = state && state.clients ? state.clients : [];
      clients = [...clients, createdClient];

      return {
        ...state,
        clients,
      };
    },
  },
};

export default ClientModel;

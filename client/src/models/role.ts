import type { Effect, Reducer } from 'umi';

import {
  query as queryRoles,
  getRoleHasPermission,
  createRoleHasPermission,
  updateRoleHasPermision,
  updateRole,
  createRole,
  getPermission,
  queryRoleList,
} from '@/services/role';
import { message } from 'antd';
import { isArray } from 'lodash';

export type RoleModelState = {
  roles?: any[];
  roleList?: any[];
  rolePermissions?: any;
  allRolePermissions?: any;
};

export type RoleModelType = {
  namespace: 'role';
  state: RoleModelState;
  effects: {
    fetch: Effect;
    fetchRoleList: Effect;
    fetchRolePermissions: Effect;
    updateRolePermissions: Effect;
    fetchAllRolePermissions: Effect;
    createRolePermissions: Effect;
    createRole: Effect;
    updateRole: Effect;
  };
  reducers: {
    saveRoles: Reducer<RoleModelState>;
    saveRoleList: Reducer<RoleModelState>;
    editRoles: Reducer<RoleModelState>;
    saveRolePermissions: Reducer<RoleModelState>;
    saveAllRolePermissions: Reducer<RoleModelState>;
    editRolePermissions: Reducer<RoleModelState>;
  };
};

const UserModel: RoleModelType = {
  namespace: 'role',

  state: {
    roles: [],
    roleList: [],
    rolePermissions: {},
    allRolePermissions: {},
  },

  effects: {
    *fetch(_, { call, put }) {
      const response = yield call(queryRoles);
      const { data } = response.data;
      if (response.status === 200) {
        yield put({
          type: 'saveRoles',
          payload: data,
        });
      }
    },
    *fetchRoleList(_, { call, put }) {
      const response = yield call(queryRoleList);
      if (response.status === 200) {
        const { data } = response.data;
        yield put({
          type: 'saveRoleList',
          payload: data,
        });
      }
    },
    *fetchRolePermissions({ payload }, { call, put }) {
      try {
        const response = yield call(getRoleHasPermission, payload.roleId);
        if (response.status === 200) {
          yield put({
            type: 'saveRolePermissions',
            payload: response?.data?.data,
          });
        }
      } catch (error) {
        message.error(error.message);
      }
    },
    *fetchAllRolePermissions({ payload }, { call, put }) {
      try {
        const response = yield call(getPermission);

        if (response.status === 200) {
          yield put({
            type: 'saveAllRolePermissions',
            payload: response?.data?.data,
          });
        }
      } catch (error) {
        message.error(error.message);
      }
    },
    *updateRolePermissions({ payload }, { call, put }) {
      try {
        const response = yield call(updateRoleHasPermision, payload);
        if (response.status === 200) {
          yield put({
            type: 'editRolePermissions',
            payload: response?.data?.data,
          });
          message.success('Permission Updated Successfully');
        }
      } catch (error) {
        message.error(error.message);
      }
    },
    *createRolePermissions({ payload }, { call, put }) {
      try {
        const response = yield call(createRoleHasPermission, payload);
        if (response.status === 200) {
          message.success('Permission Created Successfully');
          const response2 = yield call(getRoleHasPermission, response?.data?.data.roleId);
          if (response2.status === 200) {
            yield put({
              type: 'saveRolePermissions',
              payload: response2?.data?.data,
            });
          }
        }
      } catch (error) {
        message.error(error.message);
      }
    },
    *createRole({ payload }, { call, put }) {
      try {
        const response = yield call(createRole, payload);
        if (response.status === 201) {
          message.success('Role Created Successfully');
          yield put({
            type: 'saveRoles',
            payload: response?.data?.data,
          });
        }
      } catch (error) {
        message.error(error.message);
      }
    },
    *updateRole({ payload }, { call, put }) {
      try {
        const response = yield call(updateRole, payload);
        if (response.status === 200) {
          yield put({
            type: 'editRoles',
            payload: response?.data?.data,
          });
          message.success('Role Updated Successfully');
        }
      } catch (error) {
        message.error(error.message);
      }
    },
  },

  reducers: {
    saveRoles(state, { payload }) {
      let finalPayload;
      if (isArray(payload)) {
        finalPayload = payload;
      } else {
        finalPayload = [...(state?.roles || []), payload];
      }
      return {
        ...state,
        roles: finalPayload,
      };
    },
    saveRoleList(state, { payload }) {
      // let finalPayload;
      // if (isArray(payload)) {
      //   finalPayload = payload;
      // } else {
      //   finalPayload = [...(state?.roles || []), payload];
      // }
      return {
        ...state,
        roleList: payload,
      };
    },

    editRoles(state, { payload }) {
      const currentRoles = state?.roles?.map((v) => {
        if (v.id === payload.id) {
          return payload;
        }
        return v;
      });
      // @ts-ignore
      return { ...state, roles: currentRoles };
    },

    saveRolePermissions(state, { payload }) {
      const rolePermissions = payload || [];
      return {
        ...state,
        rolePermissions,
      };
    },
    saveAllRolePermissions(state, { payload }) {
      const allRolePermissions = payload || {};
      return {
        ...state,
        allRolePermissions,
      };
    },
    editRolePermissions(state, { payload }) {
      const rolePermissions = payload || {};

      const finalRolePermissions = state?.rolePermissions;
      // merge the edited permission to current role permissions object
      Object.keys(finalRolePermissions || {})?.forEach((key) => {
        Object.keys(finalRolePermissions[key]).forEach((operation) => {
          if (
            finalRolePermissions[key][operation]?.rolePermissionId === rolePermissions?.id
          ) {
            finalRolePermissions[key][operation].isAllowed = rolePermissions.isAllowed;
          }
        });
      });

      return {
        ...state,
        rolePermissions: finalRolePermissions,
      };
    },
  },
};

export default UserModel;

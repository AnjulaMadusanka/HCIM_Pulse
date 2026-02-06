import type { Effect, Reducer } from 'umi';

import {
  query as queryUsers,
  create as createUser,
  update as updateUser,
  deleteUser,
  queryUsersByRole,
  updateProfile,
  getProfile,
  uploadUserProfilePicture,
  getUserProfilePicture,
  changePassword,
  checkEmail,
  resetUserPassword,
} from '@/services/user';

import type { IUserSession } from '@/session/auth';
import { logout } from '@/session/auth';
import { getSession } from '@/session/auth';
import { message } from 'antd';
import { bufferToDataURI } from '@/utils/utils';

export type CurrentUser = {
  avatar?: string;
  name?: string;
  email?: string;
  role?: any;
  title?: string;
  group?: string;
  signature?: string;
  tags?: {
    key: string;
    label: string;
  }[];
  userid?: string;
  unreadCount?: number;
};

export type UserModelState = {
  profilePictureUrl?: string;
  currentUser?: CurrentUser;
  users?: any[];
  roles?: any;
};

export type UserModelType = {
  namespace: 'user';
  state: UserModelState;
  effects: {
    fetch: Effect;
    fetchCurrent: Effect;
    create: Effect;
    update: Effect;
    delete: Effect;
    queryUsersByRole: Effect;
    updateUserProfile: Effect;
    getUserProfile: Effect;
    uploadUserProfilePicture: Effect;
    getUserProfilePicture: Effect;
    changePassword: Effect;
    checkUserEmail: Effect;
    resetUserPassword: Effect;
  };
  reducers: {
    saveCurrentUser: Reducer<UserModelState>;
    saveUsers: Reducer<UserModelState>;
    removeUser: Reducer<UserModelState>;
    updateUsers: Reducer<UserModelState>;
    changeNotifyCount: Reducer<UserModelState>;
    saveUsersByRole: Reducer<UserModelState>;
    updateModifiedUsers: Reducer<UserModelState>;
    updateProfile: Reducer<UserModelState>;
    updateAvatar: Reducer<UserModelState>;
  };
};

const UserModel: UserModelType = {
  namespace: 'user',

  state: {
    profilePictureUrl: '',
    users: [],
    currentUser: {},
    roles: {},
  },

  effects: {
    *fetch({ payload }, { call, put }) {
      const callback = call(queryUsers);
      const userResponse = yield callback;

      yield put({
        type: 'saveUsers',
        payload: userResponse?.data?.data,
      });
    },
    *fetchCurrent(_, { call, put }) {
      const session: IUserSession = yield call(getSession);

      const user: CurrentUser = session
        ? {
            name: `${session.firstName} ${session.lastName}`,
            userid: session.id,
            role: session.role,
            email: session.email,
          }
        : {};
      if (localStorage.getItem('profilePicThumbnail')) {
        yield put({
          type: 'updateAvatar',
          payload: {
            profilePictureUrl: bufferToDataURI(
              JSON.parse(localStorage.getItem('profilePicThumbnail') || '{}'),
              'image/jpg'
            ),
          },
        });
      }
      yield put({
        type: 'saveCurrentUser',
        payload: user,
      });
    },
    *create({ payload, onComplete }, { call, put }) {
      const response = yield call(createUser, payload);
      if (response.status === 201) {
        const { data } = response?.data;
        yield put({
          type: 'updateUsers',
          payload: data,
        });
        message.success('User Created Successfully');
      }
      if (onComplete) {
        onComplete();
      }
    },
    *update({ payload, onComplete }, { call, put }) {
      const response = yield call(updateUser, payload);
      if (response.status === 200) {
        const { data } = response?.data;
        yield put({
          type: 'updateModifiedUsers',
          payload: data,
        });
        const loggedUser: any = localStorage.getItem("SESSION_KEY");
        if (data.id === JSON.parse(loggedUser).id) {
          const updatedData: any = {
            ...(JSON.parse(loggedUser)),
            firstName: data.firstName,
            lastName: data.lastName
          };
          localStorage.setItem("SESSION_KEY",JSON.stringify(updatedData) )
          yield put({
            type: "user/saveCurrentUser",
            payload: {
              email: data.email,
              name: `${data.firstName} ${data.lastName}`,
              role: data.role,
              userId: data.id
            }
          })
        }
        message.success('User Updated Successfully');
        if (onComplete) {
          onComplete();
        }
      }
    },
    *delete({ payload, onComplete }, { call, put }) {
      const response = yield call(deleteUser, payload);
      if (response.status === 200) {
        const { data } = response?.data;
        yield put({
          type: 'removeUser',
          payload: data,
        });
        message.success('User Deleted Successfully');
      }
      if (onComplete) {
        onComplete();
      }
    },
    *queryUsersByRole({ payload }, { call, put }) {
      const { roleName, role } = payload;
      const response = yield call(queryUsersByRole, roleName);

      if (response.status === 200) {
        const { data } = response.data;
        yield put({
          type: 'saveUsersByRole',
          payload: { [role]: data },
        });
      }
    },
    *getUserProfile(_, { call, put }) {
      const response = yield call(getProfile);
      if (response.status === 200) {
        const { data } = response.data;
        yield put({
          type: 'updateProfile',
          payload: data,
        });
        const { profilePicThumbnail } = data;

        yield put({
          type: 'updateAvatar',
          payload: {
            profilePictureUrl: bufferToDataURI(profilePicThumbnail, 'image/jpg'),
          },
        });
      }
    },
    *updateUserProfile({ payload }, { call, put }) {
      const response = yield call(updateProfile, payload);
      if (response.status === 200) {
        const { data } = response?.data;
        yield put({
          type: 'updateUsersProfiles',
          payload: data,
        });
        message.success('Profile Updated Successfully');
      }
    },
    *uploadUserProfilePicture({ payload, onComplete }, { call, put }) {
      try {
        const { id, data } = payload;
        const response = yield call(uploadUserProfilePicture, id, data);
        if (response.status === 200) {
          message.success(response.data.message);
          // after update get the image
          const { data } = response.data;
          const { profilePicThumbnail } = data;
          localStorage.setItem(
            'profilePicThumbnail',
            JSON.stringify(profilePicThumbnail)
          );
          yield put({
            type: 'updateAvatar',
            payload: {
              profilePictureUrl: bufferToDataURI(profilePicThumbnail, 'image/jpg'),
            },
          });
          if (onComplete) {
            onComplete(data);
          }
        }
      } catch (error) {
        message.error(error.message);
        yield put({
          type: 'updateAvatar',
          payload: { profilePictureUrl: '' },
        });
      }
    },
    *getUserProfilePicture({ payload }, { call, put }) {
      try {
        const { id } = payload;
        const response = yield call(getUserProfilePicture, id);
        if (response.status === 200) {
          const { data } = response.data;
          const { profilePictureUrl } = data;
          yield put({
            type: 'updateAvatar',
            payload: { profilePictureUrl },
          });
        }
      } catch (error) {
        message.error(error.message);
        yield put({
          type: 'updateAvatar',
          payload: { profilePictureUrl: '' },
        });
      }
    },
    *changePassword({ payload }, { call }) {
      const response = yield call(changePassword, payload);
      if (response.status === 200) {
        message.success('Password changed successfully! Please relogin');
        logout();
        setTimeout(() => {
          window.location.href = '/';
        }, 2000);
      }
    },
    *checkUserEmail({ payload, onComplete }, { call, put }) {
      try {
        const response = yield call(checkEmail, payload);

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
    *resetUserPassword({ payload, onComplete }, { call }) {
      const response = yield call(changePassword, payload);
      if (response.status === 200) {
        message.success('User Password Changed Successfully');
        if (onComplete) {
          onComplete();
        }
      }
    },
  },

  reducers: {
    saveCurrentUser(state, action) {
      return {
        ...state,
        currentUser: action.payload || {},
      };
    },
    saveUsers(state, { payload }) {
      return {
        ...state,
        users: payload,
      };
    },
    removeUser(state, { payload }) {
      const { id } = payload;
      const users = state && state.users ? state.users : [];
      return {
        ...state,
        users: users.filter((user: Record<string, any>) => user.id !== id),
      };
    },
    updateUsers(state, { payload }) {
      const createdUser = payload || {};
      let users = state && state.users ? state.users : [];
      users = [...users, createdUser];
      return {
        ...state,
        users,
      };
    },
    updateModifiedUsers(state, { payload }) {
      const updatedUser = payload || {};
      const users = state && state.users ? state.users : [];
      return {
        ...state,
        users: users.map((x: Record<string, any>) =>
          x.id === updatedUser.id ? { ...x, ...updatedUser } : x
        ),
      };
    },
    changeNotifyCount(
      state = {
        currentUser: {},
      },
      action
    ) {
      return {
        ...state,
        currentUser: {
          ...state.currentUser,
          notifyCount: action.payload.totalCount,
          unreadCount: action.payload.unreadCount,
        },
      };
    },
    saveUsersByRole(state, { payload }) {
      return { ...state, roles: { ...state?.roles, ...payload } };
    },
    updateProfile(state, { payload }) {
      return { ...state, profile: { ...payload } };
    },
    updateAvatar(state, { payload }) {
      const { profilePictureUrl } = payload;
      return { ...state, profilePictureUrl };
    },
  },
};

export default UserModel;

import type { Reducer, Effect } from 'umi';
import type { DefaultSettings } from '../../config/defaultSettings';
import defaultSettings from '../../config/defaultSettings';
import { fetchSettings, updateSettings, uploadImage } from '@/services/setting';
import { message } from 'antd';

export type SettingModelType = {
  namespace: 'settings';
  state: DefaultSettings;
  reducers: {
    changeSetting: Reducer<DefaultSettings>;
  };
  effects: {
    fetch: Effect;
    update: Effect;
    uploadImage: Effect;
  };
};

const updateColorWeak: (colorWeak: boolean) => void = (colorWeak) => {
  const root = document.getElementById('root');
  if (root) {
    root.className = colorWeak ? 'colorWeak' : '';
  }
};

const SettingModel: SettingModelType = {
  namespace: 'settings',
  state: defaultSettings,
  effects: {
    *fetch(_, { call, put }) {
      const response = yield call(fetchSettings);
      if (response?.data) {
        yield put({
          type: 'changeSetting',
          payload: response.data,
        });
      }
    },
    *update({ payload }, { call, put }) {
      try {
        const response = yield call(updateSettings, payload);
        if (response?.status === 200) {
          const {data} = response.data
          message.success('Settings Updated Sucessfully');
          yield put({
            type: 'changeSetting',
            payload: data,
          });
        }
      } catch (error) {
        message.error(error.message);
      }
    },
    *uploadImage({ payload }, { call, put }) {
      try {
        const response = yield call(uploadImage, payload);
        if (response?.status === 200) {
          const {data} = response.data
          message.success('Image Updated Sucessfully');
          yield put({
            type: 'changeSetting',
            payload: data,
          });
        }
      } catch (error) {
        message.error(error.message);
      }
    },
  },

  reducers: {
    changeSetting(state = defaultSettings, { payload }) {
      const { colorWeak, contentWidth } = payload;

      if (state.contentWidth !== contentWidth && window.dispatchEvent) {
        window.dispatchEvent(new Event('resize'));
      }
      updateColorWeak(!!colorWeak);
      return {
        ...state,
        ...payload,
      };
    },
  },
};
export default SettingModel;

// https://umijs.org/config/
import { defineConfig } from 'umi';
import defaultSettings from './defaultSettings';
import proxy from './proxy';
import routes from './routes';
import path from 'path';

const {
  REACT_APP_ENV,
  REACT_APP_SERVER_HOST,
  REACT_APP_CAPTCHA_SITE_KEY,
  REACT_APP_COLOR_THEME,
  REACT_APP_LOGIN_DESCRIPTION,
  REACT_APP_LOGIN_CONTACT_DESCRIPTION,
  REACT_APP_LOGIN_CONTACT_EMAIL,
  REACT_APP_IDLE_TIME,
  REACT_APP_MAX_FILE_SIZE_TEXT,
  REACT_APP_MAX_FILE_SIZE,
  REACT_APP_JOB_SUMMARY_TYPE,
  REACT_APP_VERSION_NUMBER,
  REACT_APP_POWER_BI_URL,
  REACT_APP_POWER_BI_TITLE,
} = process.env;

const theme = JSON.parse(REACT_APP_COLOR_THEME || '{}') || defaultSettings;

export default defineConfig({
  hash: true,
  antd: {},
  dva: {
    hmr: true,
    //@see https://github.com/umijs/umi/issues/4341
    skipModelValidate: true,
  },
  history: {
    type: 'hash',
  },
  locale: {
    // default zh-CN
    default: 'en-US',
    antd: true,
    // default true, when it is true, will use `navigator.language` overwrite default
    baseNavigator: false,
    title: false,
  },
  dynamicImport: {
    loading: '@/components/PageLoading/index',
  },
  targets: {
    ie: 11,
  },
  // umi routes: https://umijs.org/docs/routing
  routes,
  // Theme for antd: https://ant.design/docs/react/customize-theme-cn
  theme,
  title: theme.title,
  ignoreMomentLocale: true,
  proxy: proxy[REACT_APP_ENV || 'dev'],
  manifest: {
    basePath: '/',
  },
  esbuild: {},
  define: {
    REACT_APP_SERVER_HOST: REACT_APP_SERVER_HOST || '',
    REACT_APP_CAPTCHA_SITE_KEY: REACT_APP_CAPTCHA_SITE_KEY || '',
    REACT_APP_COLOR_THEME: REACT_APP_COLOR_THEME || '',
    REACT_APP_LOGIN_DESCRIPTION: REACT_APP_LOGIN_DESCRIPTION || '',
    REACT_APP_LOGIN_CONTACT_DESCRIPTION: REACT_APP_LOGIN_CONTACT_DESCRIPTION || '',
    REACT_APP_LOGIN_CONTACT_EMAIL: REACT_APP_LOGIN_CONTACT_EMAIL || '',
    REACT_APP_IDLE_TIME: REACT_APP_IDLE_TIME || '',
    REACT_APP_MAX_FILE_SIZE_TEXT: REACT_APP_MAX_FILE_SIZE_TEXT || '',
    REACT_APP_MAX_FILE_SIZE: REACT_APP_MAX_FILE_SIZE || '',
    REACT_APP_JOB_SUMMARY_TYPE: REACT_APP_JOB_SUMMARY_TYPE || '',
    REACT_APP_VERSION_NUMBER: REACT_APP_VERSION_NUMBER || 0,
    REACT_APP_POWER_BI_URL: REACT_APP_POWER_BI_URL || '',
    REACT_APP_POWER_BI_TITLE: REACT_APP_POWER_BI_TITLE || '',
  },
  plugins: ['webpack-externals-plugin'],
  chainWebpack: (config, { webpack }) => {
    config.resolve.alias.set('src', path.resolve(__dirname, 'src'));
    // webpack module worker-loader config options
    const worker_loader_config_options = {
      inline: 'fallback',
      publicPath: './workers/',
      esModule: true,
    };
    // add module according to webpack-chain mechanism
    config.module
      .rule('worker')
      .test(/\.worker\.ts$/)
      .include.add(path.resolve(__dirname, 'src'))
      .end()
      .use('worker-loader')
      .loader('worker-loader')
      .options(worker_loader_config_options);
  },
});

import { LockOutlined, UserOutlined } from '@ant-design/icons';
import { Alert, Typography, Space, Spin, message, notification } from 'antd';
import React, { useCallback, useEffect, useState, useRef } from 'react';
import ProForm, { ProFormCheckbox, ProFormText } from '@ant-design/pro-form';
import { useIntl, connect, FormattedMessage } from 'umi';
import type { Dispatch } from 'umi';
import { Link } from 'umi';
import type { StateType } from '@/models/login';
import type { LoginParamsType } from '@/services/login';
import type { ConnectState } from '@/models/connect';

import styles from '../index.less';
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3';
import moment from 'moment';
import { isEmpty } from 'lodash';

moment.locale('en');
const { Text } = Typography;

export type LoginProps = {
  dispatch: Dispatch;
  userLogin: StateType;
  submitting?: boolean;
};

interface ActionType {
  focus: () => void;
  submit: () => void;
  getFieldError: (name: String) => any;
}

// const LoginMessage: React.FC<{
//   content: string;
// }> = ({ content }) => (
//   <Alert
//     style={{
//       marginBottom: 24,
//     }}
//     message={content}
//     type="error"
//     showIcon
//   />
// );

const Login: React.FC<LoginProps> = (props) => {
  const { userLogin = {}, submitting } = props;
  const { code, data } = userLogin;
  const [type, setType] = useState<string>('account');
  const [captchaToken, setCaptchaToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [captchaLoading, setCaptchaLoading] = useState(false);

  const intl = useIntl();
  const formRef = useRef<ActionType>();
  const fieldRef = useRef<ActionType>();

  const { executeRecaptcha } = useGoogleReCaptcha();
  const handleReCaptchaVerify = useCallback(async () => {
    if (!executeRecaptcha) {
      setCaptchaToken('');
      return;
    }
    const token = await executeRecaptcha('login');
    if (token) {
      setCaptchaLoading(false);
    }
    setCaptchaToken(token);
  }, [executeRecaptcha]);

  useEffect(() => {
    handleReCaptchaVerify();
  }, [handleReCaptchaVerify, captchaToken]);

  const handleSubmit = async (values: LoginParamsType) => {
    setLoading(true);
    const { dispatch } = props;
    await handleReCaptchaVerify();
    if (!captchaToken) {
      notification.error({
        message: `Network Error`,
        key: '1', // To prevent duplcate notification
        description: 'Unable to load captcha please try again',
      });
      setLoading(false);
      return;
    }
    await dispatch({
      type: 'login/login',
      payload: { ...values, type, captchaToken },
    });
    setLoading(false);
  };
  return (
    <div className={styles.main}>
      <Spin spinning={!captchaToken}>
        <ProForm
          autoComplete="new-password"
          initialValues={{
            autoLogin: true,
          }}
          submitter={{
            render: (_, dom) => dom.pop(),
            searchConfig: {
              submitText: 'Login',
            },
            submitButtonProps: {
              loading: submitting || loading,
              disabled: loading || submitting,
              size: 'large',
              style: {
                width: '100%',
              },
            },
          }}
          isKeyPressSubmit={true}
          formRef={formRef}
          onFinish={(values) => {
            handleSubmit(values as LoginParamsType);
            return Promise.resolve();
          }}>
          {/* {status === 'error' && loginType === 'account' && !submitting && (
          <LoginMessage
            content={intl.formatMessage({
              id: 'pages.login.accountLogin.errorMessage',
              defaultMessage: 'Incorrect account or password',
            })}
          />
        )} */}
          {code === 423 && (
            <Alert
              message={
                <Text type="danger">{`You have exceeded the maximum number of login attempts.  Your account is locked until ${moment
                  .unix(data?.accountLockUntil)
                  .format(
                    'YYYY/MM/DD h:mm:ss A'
                  )}. You may attempt to login again after that time.`}</Text>
              }
              style={{ border: 'ridge', borderColor: 'red' }}
              banner
              type="error"
              showIcon={false}
            />
          )}
          <br />
          {type === 'account' && (
            <>
              <ProFormText
                name="email"
                fieldProps={{
                  size: 'large',
                  prefix: <UserOutlined className={styles.prefixIcon} />,
                  onPressEnter: () => {
                    if (
                      formRef?.current?.getFieldError('email') &&
                      isEmpty(formRef?.current?.getFieldError('email'))
                    ) {
                      fieldRef?.current?.focus();
                    }
                  },
                }}
                placeholder={intl.formatMessage({
                  id: 'pages.login.email.placeholder',
                  defaultMessage: 'usernamer',
                })}
                rules={[
                  {
                    required: true,
                    type: 'email',
                    message: (
                      <FormattedMessage
                        id="pages.login.email.required"
                        defaultMessage="Please enter email"
                      />
                    ),
                  },
                ]}
              />
              <ProFormText.Password
                name="password"
                fieldProps={{
                  size: 'large',
                  prefix: <LockOutlined className={styles.prefixIcon} />,
                  ref: fieldRef,
                  onPressEnter: () => {
                    formRef?.current?.submit();
                  },
                }}
                placeholder={intl.formatMessage({
                  id: 'pages.login.password.placeholder',
                  defaultMessage: 'password',
                })}
                rules={[
                  {
                    required: true,
                    message: (
                      <FormattedMessage
                        id="pages.login.password.required"
                        defaultMessage="Please enter the password"
                      />
                    ),
                  },
                ]}
              />
            </>
          )}

          {/* {status === 'error' && loginType === 'mobile' && !submitting && (
          <LoginMessage content="Verification code error" />
        )} */}

          <div
            style={{
              marginBottom: 24,
            }}>
            {/* <ProFormCheckbox noStyle name="autoLogin">
            <FormattedMessage id="pages.login.rememberMe" defaultMessage="Remember Me" />
          </ProFormCheckbox> */}
            <Link
              style={{
                float: 'right',
              }}
              to="/user/forgot-password">
              <FormattedMessage
                id="pages.login.forgotPassword"
                defaultMessage="Forgot Password"
              />
            </Link>
          </div>
        </ProForm>
      </Spin>
      <div
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          display: 'flex',
          letterSpacing: '0.3px',
        }}>
        <a target="_blank" href={`${REACT_APP_SERVER_HOST}/privacy`}>
          Privacy Policy
        </a>
        <a
          style={{
            fontSize: '1.4rem',
            padding: '0 0.2rem',
            cursor: 'unset',
          }}>
          ·
        </a>
        <a target="_blank" href={`${REACT_APP_SERVER_HOST}/termsofservice`}>
          Terms of Service
        </a>
      </div>
    </div>
  );
};

export default connect(({ login, loading }: ConnectState) => ({
  userLogin: login,
  submitting: loading.effects['login/login'],
}))(Login);

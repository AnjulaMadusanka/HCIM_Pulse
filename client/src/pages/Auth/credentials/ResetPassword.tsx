import React from 'react';
import { LockOutlined} from '@ant-design/icons';
import { Alert, Typography } from 'antd';
import ProForm, { ProFormText } from '@ant-design/pro-form';
import { useIntl, connect, FormattedMessage } from 'umi';
import { Link } from 'umi';

import type { Dispatch } from 'umi';
import type { credentialModalStateType } from '@/models/credential';
import type { LoginParamsType } from '@/services/login';
import type { ConnectState } from '@/models/connect';

import styles from '../index.less';

const { Title } = Typography;

export type CredentialProps = {
  dispatch: Dispatch;
  userCredential: credentialModalStateType;
  submitting?: boolean;
  match: any;
};

const LoginMessage: React.FC<{
  content: string;
}> = ({ content }) => (
  <Alert
    style={{
      marginBottom: 24,
    }}
    message={content}
    type="error"
    showIcon
  />
);

const ResetPassword: React.FC<CredentialProps> = (props) => {
  const { userCredential, submitting, match } = props;
  const {id, token} = match.params;
  const { status, message } = userCredential;
  const intl = useIntl();

  const handleSubmit = (values: LoginParamsType) => {
    const { dispatch } = props;
    dispatch({
      type: 'credential/resetPassword',
      payload: { ...values, id, token },
    });
  };
  return (
    <div className={styles.main}>
      <ProForm
        initialValues={{
          autoLogin: true,
        }}
        submitter={{
          render: (_, dom) => dom.pop(),
          searchConfig: {
            submitText: 'Submit',
          },
          submitButtonProps: {
            loading: submitting,
            size: 'large',
            style: {
              width: '100%',
            },
          },
        }}
        onFinish={(values) => {
          handleSubmit(values as LoginParamsType);
          return Promise.resolve();
        }}
      >


        {status === 'error' && !submitting && (
          <LoginMessage
            content={message}
          />
        )}
          <>
            <Title level={5}>Reset Password</Title>
            <ProFormText.Password
              name="password"
              fieldProps={{
                size: 'large',
                prefix: <LockOutlined className={styles.prefixIcon} />,
              }}
              placeholder='New Password'
              label="New Password"
              rules={[
                {
                  required: true,
                  message: "Must contain at least 8 characters",
                  min: 8
                },
                {
                  required: true,
                  message: "Must contain at least one lowercase character",
                  pattern: RegExp('[a-z]')
                },
                {
                  required: true,
                  message: "Must contain at least one uppercase character",
                  pattern: RegExp('[A-Z]')
                },
                {
                  required: true,
                  message: "Must contain at least one special character",
                  pattern: RegExp('[~_!@#$%^&*()\\[\\],.?":;{}|\\\\\<>=+()-\\s\\/`\'\]'),
                },
                {
                  required: true,
                  message: "Must contain at least one digit",
                  pattern: RegExp('[0-9]')
                },
              ]}
            />
            <ProFormText.Password
              name="confirmPassword"
              fieldProps={{
                size: 'large',
                prefix: <LockOutlined className={styles.prefixIcon} />,
              }}
              placeholder='Confirm Password'
              label="Confirm Password"
              rules={[
                {
                  required: true,
                  message: "Please confirm the new password"
                },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('password') === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error('The two passwords that you entered do not match'));
                  },
                })
              ]}
            />
          </>
        <div
          style={{
            marginBottom: 24,
          }}
        >
          <Link
            style={{
              float: 'right',
            }}
            to="/user/login"
          >
            <FormattedMessage id="pages.login.login" defaultMessage="Login" />
          </Link>
        </div>
      </ProForm>

    </div>
  );
};

export default connect(({ credential, loading }: ConnectState) => ({
  userCredential: credential,
  submitting: loading.effects['credential/ResetPassword'],
}))(ResetPassword);

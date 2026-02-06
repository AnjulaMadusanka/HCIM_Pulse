import React, { useCallback, useEffect } from 'react';
import { LockOutlined } from '@ant-design/icons';
import { Typography } from 'antd';
import ProForm, { ProFormText } from '@ant-design/pro-form';
import { connect, history } from 'umi';
import { getSession } from '@/session/auth';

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
};

const ChangeInitialPassword: React.FC<CredentialProps> = (props) => {
  const { submitting } = props;
  const session = getSession();

  const checkAuthParams = useCallback(() => {
    if (!(session && session.id)) {
      history.push('/user/login');
    }
    if (session && session.isActiveAccount) {
      history.push('/');
    }
  }, [session]);

  useEffect(() => {
    checkAuthParams();
  }, [checkAuthParams]);

  const handleSubmit = (values: LoginParamsType) => {
    const { dispatch } = props;
    dispatch({
      type: 'credential/changeInitialPassword',
      payload: { ...values, id: session.id },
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
        }}>
        <>
          <Title level={5}>Choose Password</Title>
          <ProFormText.Password
            name="password"
            fieldProps={{
              size: 'large',
              prefix: <LockOutlined className={styles.prefixIcon} />,
            }}
            placeholder="New Password"
            label="New Password"
            rules={[
              {
                required: true,
                message: 'Must contain at least 8 characters',
                min: 8,
              },
              {
                required: true,
                message: 'Must contain at least one lowercase character',
                pattern: RegExp('[a-z]'),
              },
              {
                required: true,
                message: 'Must contain at least one uppercase character',
                pattern: RegExp('[A-Z]'),
              },
              {
                required: true,
                message: 'Must contain at least one special character',
                pattern: RegExp('[~_!@#$%^&*()\\[\\],.?":;{}|\\\\\<>=+()-\\s\\/`\'\]'),
              },
              {
                required: true,
                message: 'Must contain at least one digit',
                pattern: RegExp('[0-9]'),
              },
            ]}
          />
          <ProFormText.Password
            name="confirmPassword"
            fieldProps={{
              size: 'large',
              prefix: <LockOutlined className={styles.prefixIcon} />,
            }}
            placeholder="Confirm Password"
            label="Confirm Password"
            rules={[
              { required: true,
                message: "Please confirm the new password"
               },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (getFieldValue('password') === value) {
                    return Promise.resolve();
                  }

                  if (!value) {
                    return Promise.reject(
                      new Error('Confirm password field is mandatory')
                    );
                  }

                  return Promise.reject(
                    new Error("The two passwords that you've entered does not match!")
                  );
                },
              }),
            ]}
          />
        </>
      </ProForm>
    </div>
  );
};

export default connect(({ credential, loading }: ConnectState) => ({
  userCredential: credential,
  submitting: loading.effects['credential/changeInitialPassword'],
}))(ChangeInitialPassword);

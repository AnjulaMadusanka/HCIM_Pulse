import React from 'react';
import {
  LockOutlined,
} from '@ant-design/icons';
import ProForm, { ProFormText } from '@ant-design/pro-form';
import { connect } from 'umi';
import type { Dispatch } from 'umi';
import type { ConnectState } from '@/models/connect';

import styles from './changePassword.less';

export type ChangePasswordProps = {
  dispatch: Dispatch;
  submitting?: boolean;
  userId: string;
};

type ChangePasswordParamsType  = {
  currentPassowrd: string;
  newPassword: string
}

const ChangePassword: React.FC<ChangePasswordProps> = (props) => {
  const { submitting, userId } = props;

  const handleSubmit = (values: ChangePasswordParamsType) => {
    const { dispatch } = props;
    dispatch({
      type: 'user/changePassword',
      payload: {...values, userId} ,
    });
  };
  return (
    <div className={styles.main} >
      <ProForm
        submitter={{
          render: (_, dom) => dom.pop(),
          searchConfig: {
            submitText: 'Submit',
          },
          submitButtonProps: {
            loading: submitting,
            size: 'middle',
          },
        }}
        onFinish={(values) => {
          handleSubmit(values as ChangePasswordParamsType);
          return Promise.resolve();
        }}
      >
          <>
            <ProFormText.Password
              name="currentPassword"
              label="Current Password"
              fieldProps={{
                size: 'large',
                prefix: <LockOutlined className={styles.prefixIcon} />,
              }}
              placeholder="Current Password"
              rules={[
                {
                  required: true,
                  message: 'Please enter the current password'
                },
              ]}
            />
            <ProFormText.Password
              name="newPassword"
              fieldProps={{
                size: 'large',
                prefix: <LockOutlined className={styles.prefixIcon} />,
              }}
              placeholder='New Password'
              label="New Password"
              rules={[
                {
                  required: true,
                  message: 'Must contain at least 8 characters',
                  min: 8
                },
                {
                  required: true,
                  message: 'Must contain at least one lowercase character',
                  pattern: RegExp('[a-z]')
                },
                {
                  required: true,
                  message: 'Must contain at least one uppercase character',
                  pattern: RegExp('[A-Z]')
                },
                {
                  required: true,
                  message: 'Must contain at least one special character',
                  pattern: RegExp('[~_!@#$%^&*()\\[\\],.?":;{}|\\\\\<>=+()-\\s\\/`\'\]'),
                },
                {
                  required: true,
                  message: 'Must contain at least one digit',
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
              required
              rules={[
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('newPassword') === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error('The two passwords that you entered do not match'));
                  },
                }),
                {
                  required: true,
                  message: 'Please confirm the new password'
                },
              ]}
            />
          </>
      </ProForm>
    </div>
  );
};

export default connect(({ loading }: ConnectState) => ({
  submitting: loading.effects['user/changePassword'],
}))(ChangePassword);

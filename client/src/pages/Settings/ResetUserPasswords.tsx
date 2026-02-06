import React, { useCallback, useEffect } from 'react';
import { LockOutlined } from '@ant-design/icons';
import ProForm, { ProFormSelect, ProFormText } from '@ant-design/pro-form';
import { Access, connect, CurrentUser as User, useAccess } from 'umi';
import { Alert, Card, Form, Layout } from 'antd';

import type { Dispatch } from 'umi';
import type { ConnectState } from '@/models/connect';

export type ResetPasswordProps = {
  dispatch: Dispatch;
  submitting?: boolean;
  users: User[];
};

type ResetPasswordParamsType = {
  currentPassowrd: string;
  newPassword: string;
};

const ResetPassword: React.FC<ResetPasswordProps> = (props) => {
  const { submitting, users, dispatch } = props;
  const [form] = Form.useForm();
  const access = useAccess();

  const handleSubmit = (values: ResetPasswordParamsType) => {
    dispatch({
      type: 'user/resetUserPassword',
      payload: values,
      onComplete: () => {
        form.resetFields();
      },
    });
  };

  const fetchUserList = useCallback(() => {
    dispatch({
      type: 'user/fetch',
      payload: {},
    });
  }, [dispatch]);

  useEffect(() => {
    fetchUserList();
  }, []);

  return (
    <Layout>
      <Access
        accessible={access.canViewDashboard}
        fallback={<Alert message="Access denied" banner />}>
        <Card
          title="Reset Other User Passwords"
          style={{ width: '100%' }}
          headStyle={{
            fontSize: '16pt',
          }}>
          <ProForm
            form={form}
            submitter={{
              render: (_, dom) => dom.pop(),
              searchConfig: {
                submitText: 'Reset',
              },
              submitButtonProps: {
                loading: submitting,
                size: 'middle',
                style: { marginTop: 15 },
              },
            }}
            onFinish={(values) => {
              handleSubmit(values as ResetPasswordParamsType);
              return Promise.resolve();
            }}>
            <>
              <ProFormSelect
                width="xl"
                options={users
                  .filter((user: User) => user?.role?.name !== 'ADMIN')
                  .map((user: any) => {
                    return {
                      value: user.id,
                      label: `${user?.firstName} ${user?.lastName}`,
                    };
                  })}
                placeholder="User"
                name="userId"
                label="User"
                // fieldProps={{
                //   onChange: ,
                // }}
                rules={[
                  {
                    required: true,
                    message: 'Please select user',
                  },
                ]}
              />
              <ProFormText.Password
                name="adminPassword"
                label="Admin Password"
                width="xl"
                fieldProps={{
                  prefix: <LockOutlined />,
                }}
                placeholder="Admin Password"
                rules={[
                  {
                    required: true,
                    message: 'Please enter the admin password',
                  },
                ]}
              />
              <ProFormText.Password
                name="newPassword"
                width="xl"
                fieldProps={{
                  prefix: <LockOutlined />,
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
                    pattern: RegExp('[~_!@#$%^&*()\\[\\],.?":;{}|\\\\<>=+()-\\s\\/`\']'),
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
                width="xl"
                fieldProps={{
                  prefix: <LockOutlined />,
                }}
                placeholder="Confirm Password"
                label="Confirm Password"
                required
                rules={[
                  {
                    required: true,
                    message: 'Please confirm the new password',
                  },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue('newPassword') === value) {
                        return Promise.resolve();
                      }
                      return Promise.reject(
                        new Error('The two passwords that you entered do not match')
                      );
                    },
                  }),
                ]}
              />
            </>
          </ProForm>
        </Card>
      </Access>
    </Layout>
  );
};

export default connect(({ loading, user }: ConnectState) => ({
  submitting: loading.effects['user/resetUserPassword'],
  users: user.users,
}))(ResetPassword);

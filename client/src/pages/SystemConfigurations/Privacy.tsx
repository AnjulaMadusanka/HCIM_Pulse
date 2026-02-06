import type { Settings } from '@ant-design/pro-layout';
import React, { useState } from 'react';
import type { Dispatch } from 'umi';
import { connect } from 'umi';
import { Switch, Card, message, Image, Divider, Button } from 'antd';

import type { ConnectState } from '@/models/connect';

import ProForm from '@ant-design/pro-form';
import Upload from './Components/UploadFile';
import { LinkOutlined } from '@ant-design/icons';

export type BasicLayoutProps = {
  settings: Settings;
  dispatch: Dispatch;
};

const BasicLayout: React.FC<BasicLayoutProps> = (props) => {
  const { dispatch, children, settings } = props;

  const handleChange = (value) => {
    dispatch({
      type: 'settings/update',
      payload: { sideNavMiniLogoEnable: value },
    });
  };

  return (
    <>
      <Card title={false} style={{ width: '100%' }}>
        <ProForm
          onFinish={async () => {
            message.success('提交成功');
          }}
          syncToUrl={(values, type) => {
            if (type === 'get') {
              return {
                ...values,
                createTimeRanger:
                  values.startTime || values.endTime
                    ? [values.startTime, values.endTime]
                    : undefined,
              };
            }
            return {
              ...values,
              expirationTime: undefined,
            };
          }}
          initialValues={settings}
          submitter={{
            render: (_, dom) => dom.pop(),
            submitButtonProps: {
              style: {
                display: 'none',
              },
            },
            resetButtonProps: {
              style: {
                // Hide the reset button
                display: 'none',
              },
            },
          }}>
          <ProForm.Item
            name="privacyPolicy"
            label=""
            valuePropName="checked">
            {/* privacy */}
            <Button
              type="link"
              icon={<LinkOutlined />}
              target="_blank"
              href={`${REACT_APP_SERVER_HOST}/privacy`}>
              Privacy Policy
            </Button>
            <br />
            <br />
            <Upload type="privacyPolicy" />
          </ProForm.Item>
          <Divider />
          <ProForm.Item
            name="termsOfService"
            label=""
            valuePropName="checked">
            <Button
              type="link"
              icon={<LinkOutlined />}
              target="_blank"
              href={`${REACT_APP_SERVER_HOST}/termsofservice`}>
              Terms of Service
            </Button>
            <br />
            <br />
            <Upload type="termsOfService" />
          </ProForm.Item>
        </ProForm>
      </Card>
    </>
  );
};

export default connect(({ global, settings }: ConnectState) => ({
  collapsed: global.collapsed,
  settings,
}))(BasicLayout);

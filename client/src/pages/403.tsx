import { Button, Result } from 'antd';
import React from 'react';
import { history } from 'umi';

const AccessDeniedPage: React.FC = () => (
  <Result
    status="403"
    title="Access Denied"
    subTitle="Sorry, you are not authorized to access this page."
    extra={
      <Button type="primary" onClick={() => history.push('/')}>
        Back Home
      </Button>
    }
  />
);

export default AccessDeniedPage;

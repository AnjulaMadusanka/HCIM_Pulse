import { Button, Result } from 'antd';
import React from 'react';
import { history } from 'umi';
import { logout } from '@/session/auth';
const Unauthorized: React.FC = () => (
  <Result
    status="403"
    title="Unauthorized"
    subTitle="Session expired please relogin to continue"
    extra={
      <Button type="primary" onClick={() => logout()}>
        Logout{' '}
      </Button>
    }
  />
);

export default Unauthorized;

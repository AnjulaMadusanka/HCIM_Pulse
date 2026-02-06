import React, { useEffect, useCallback, useState } from 'react';
import { Card, Row, Col, Badge, Button, Space, Alert, Typography } from 'antd';
import { connect, Link, Access, useAccess } from 'umi';
import { startCase, toLower } from 'lodash';
import { IntlProvider, enUSIntl } from '@ant-design/pro-table';
import ProList from '@ant-design/pro-list';
import RoleModal from './Components/RoleModal';

import type { ConnectState } from '@/models/connect';
import type { Dispatch, ConnectProps } from 'umi';
import { EditOutlined, EyeOutlined } from '@ant-design/icons';

const { Text } = Typography;

type UserRolesProps = {
  dispatch: Dispatch;
  loading: any;
  roles?: any[];
} & ConnectProps;

interface IData {
  id: string;
  name: string;
  createdAt: string;
  description: string;
}

const UserRoles: React.FC<UserRolesProps> = (props) => {
  const { loading, roles, dispatch } = props;
  const [isRoleModalOpen, setRoleModalOpen] = useState(false);
  const [currentRoleData, setCurrentRoleData] = useState({
    id: null,
  });
  const isLoadingCreateOrUpdate: boolean =
    loading.effects['role/createRole'] || loading.effects['role/updateRole'];
  const isFetchRoles: boolean = loading.effects['role/fetch'];

  const access = useAccess();
  const fetchRoles = useCallback(() => {
    dispatch({
      type: 'role/fetch',
      payload: {},
    });
  }, [dispatch]);

  useEffect(() => {
    fetchRoles();
  }, [fetchRoles]);

  const handleSaveOrUpdate = async (finalValue: any) => {
    if (currentRoleData?.id) {
      dispatch({
        type: 'role/updateRole',
        payload: { ...finalValue, id: currentRoleData?.id },
      });
    } else {
      dispatch({
        type: 'role/createRole',
        payload: finalValue,
      });
    }
    setRoleModalOpen(false);
    setCurrentRoleData({ id: null });
  };

  return (
    <>
      <Access
        accessible={access.canViewRoleManagement}
        fallback={<Alert message="Access Denied" banner />}>
        <Row>
          <Col span={24}>
            <Card
              title="User Roles "
              bordered={true}
              extra={
                <Button
                  type="primary"
                  disabled={isFetchRoles}
                  onClick={() => setRoleModalOpen(true)}>
                  Create New Role
                </Button>
              }>
              <IntlProvider value={enUSIntl}>
                <ProList<{ title: string }>
                  rowKey="title"
                  split={true}
                  loading={isFetchRoles}
                  dataSource={
                    roles && roles?.length > 0
                      ? roles.map(
                          ({
                            id,
                            name,
                            description,
                            createdAt,
                          }: IData) => {
                            const data = {
                              key: id,
                              id,
                              title: startCase(toLower(name)),
                              name,
                              description,
                              createdAt,
                            };
                            return {
                              ...data,
                            };
                          }
                        )
                      : []
                  }
                  metas={{
                    title: {
                      render: (text) => {
                        return <Text style={{ cursor: 'default' }}>{text}</Text>;
                      },
                    },

                    description: {
                      render: (text) => {
                        return text;
                      },
                    },
                    avatar: {
                      render: () => {
                        return <Badge status="default" />;
                      },
                    },

                    actions: {
                      render: (_, entity: any) => {
                        return (
                          <>
                            <Space>
                              <Link
                                to={`role-permission-management/${entity?.key}/${entity.title}`}>
                                <EyeOutlined />
                                {/* View permission */}
                              </Link>

                              <EditOutlined
                                style={{ marginLeft: 12 }}
                                onClick={() => {
                                  setRoleModalOpen(true);
                                  setCurrentRoleData(entity);
                                }}
                              />
                            </Space>
                          </>
                        );
                      },
                    },
                  }}
                />
              </IntlProvider>
              <RoleModal
                visible={isRoleModalOpen}
                onOk={() => setRoleModalOpen(false)}
                onCancel={() => {
                  setRoleModalOpen(false);
                  setCurrentRoleData({ id: null });
                }}
                currentRoleData={currentRoleData}
                handleSubmit={handleSaveOrUpdate}
                isLoadingCreateOrUpdate={isLoadingCreateOrUpdate}
              />
            </Card>
          </Col>
        </Row>
      </Access>
    </>
  );
};

export default connect(({ role, loading }: ConnectState) => {
  return {
    roles: role.roles,
    loading,
  };
})(UserRoles);

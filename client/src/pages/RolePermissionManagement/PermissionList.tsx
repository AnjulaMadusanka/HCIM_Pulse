import React, { useEffect, useCallback } from 'react';
import { Card, Row, Col, Badge, PageHeader, Alert } from 'antd';
import { connect, history, Access, useAccess } from 'umi';

import { startCase, toLower } from 'lodash';
import { IntlProvider, enUSIntl } from '@ant-design/pro-table';

import type { ConnectState } from '@/models/connect';
import type { Dispatch, ConnectProps } from 'umi';
import ProList from '@ant-design/pro-list';
import Checkbox from 'antd/lib/checkbox/Checkbox';

type PermissionListProps = {
  dispatch: Dispatch;
  loading?: boolean;
  roles?: any[];
  rolePermissions: any;
  allRolePermissions: any;
  workflowPermissions?: any[];
  workflowStates: string[];
  match: any;
} & ConnectProps;

const RolePermissions: React.FC<PermissionListProps> = (props) => {
  const { loading, dispatch, rolePermissions, match, allRolePermissions } = props;
  const { roleId, userRole } = match.params;
  const access = useAccess();

  const fetchRolePermissions = useCallback(() => {
    dispatch({
      type: 'role/fetchRolePermissions',
      payload: { roleId },
    });
  }, [dispatch, roleId]);

  const fetchAllRolePermissions = useCallback(() => {
    dispatch({
      type: 'role/fetchAllRolePermissions',
      payload: {},
    });
  }, [dispatch]);
  const fetchRoles = useCallback(() => {
    dispatch({
      type: 'role/fetch',
      payload: {},
    });
  }, [dispatch]);
  useEffect(() => {
    fetchRoles();
  }, [fetchRoles]);

  useEffect(() => {
    fetchAllRolePermissions();
  }, [fetchAllRolePermissions]);

  useEffect(() => {
    fetchRolePermissions();
  }, [fetchRolePermissions]);

  const routes = [
    {
      path: 'role-permission-management',
      breadcrumbName: 'User Roles',
    },
    {
      path: '',
      breadcrumbName: `${userRole} Permissions`,
    },
  ];

  const handleUpdateOrCreatePermission = useCallback(
    (isAllowed: boolean, permissionId: string, rolePermissionId: string) => {
      if (rolePermissionId) {
        dispatch({
          type: 'role/updateRolePermissions',
          payload: { isAllowed, id: rolePermissionId, roleId },
        });
      } else {
        dispatch({
          type: 'role/createRolePermissions',
          payload: { permissionId, roleId },
        });
      }
    },
    []
  );

  const getConfigurablePermission = (name: string) => {
    //Block Access to Super Admin
    if (roleId === '47bf70bc-449c-44d9-9895-0695b851620a') {
      if (
        [
          'PROFILE',
          'USER',
        ].includes(name) ||
        name.endsWith('USER')
      ) {
        return true;
      }
    }
    return false;
  };
  return (
    <>
      {' '}
      <Access
        accessible={access.canViewRoleManagement}
        fallback={<Alert message="Access Denied" banner />}>
        <Row>
          <Col span={24}>
            <Card
              title={
                <PageHeader
                  className="site-page-header"
                  onBack={() => history.goBack()}
                  breadcrumb={{ routes }}
                />
              }
              bordered={true}>
              <IntlProvider value={enUSIntl} de>
                <ProList<{ title: string }>
                  rowKey="title"
                  split={true}
                  dataSource={Object.keys(allRolePermissions || {})
                    ?.sort()
                    .map((key, i) => {
                      const data = {
                        key: i,
                        title: startCase(toLower(key)),
                        name: key,
                        actions: allRolePermissions[key],
                      };

                      return {
                        ...data,
                      };
                    })}
                  metas={{
                    title: {},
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

                    extra: {
                      render: (_, entity: any) => (
                        <div
                          style={{
                            minWidth: 200,
                            flex: 1,
                            display: 'flex',
                            justifyContent: 'flex-end',
                          }}>
                          <table>
                            <thead>
                              <tr>
                                <th></th>
                                <th></th>
                                <th></th>
                                <th></th>
                              </tr>
                            </thead>
                            <tbody>
                              <tr>
                                <td width="120">
                                  {entity.actions?.CREATE?.permissionId && (
                                    <Checkbox
                                      checked={
                                        rolePermissions[entity?.name]?.CREATE?.isAllowed
                                      }
                                      disabled={getConfigurablePermission(entity?.name)}
                                      onChange={(e) => {
                                        handleUpdateOrCreatePermission(
                                          e.target.checked,
                                          entity.actions?.CREATE?.permissionId,
                                          rolePermissions[entity?.name]?.CREATE
                                            ?.rolePermissionId
                                        );
                                      }}>
                                      CREATE
                                    </Checkbox>
                                  )}
                                </td>
                                <td width="120">
                                  {entity.actions?.READ?.permissionId && (
                                    <Checkbox
                                      checked={
                                        rolePermissions[entity?.name]?.READ?.isAllowed
                                      }
                                      disabled={getConfigurablePermission(entity?.name)}
                                      onChange={(e) => {
                                        handleUpdateOrCreatePermission(
                                          e.target.checked,
                                          entity.actions?.READ?.permissionId,
                                          rolePermissions[entity?.name]?.READ
                                            ?.rolePermissionId
                                        );
                                      }}>
                                      READ
                                    </Checkbox>
                                  )}
                                </td>
                                <td width="120">
                                  {entity.actions?.UPDATE?.permissionId && (
                                    <Checkbox
                                      checked={
                                        rolePermissions[entity?.name]?.UPDATE?.isAllowed
                                      }
                                      disabled={getConfigurablePermission(entity?.name)}
                                      onChange={(e) => {
                                        handleUpdateOrCreatePermission(
                                          e.target.checked,
                                          entity.actions?.UPDATE?.permissionId,
                                          rolePermissions[entity?.name]?.UPDATE
                                            ?.rolePermissionId
                                        );
                                      }}>
                                      UPDATE
                                    </Checkbox>
                                  )}
                                </td>
                                <td width="120">
                                  {entity.actions?.DELETE?.permissionId && (
                                    <Checkbox
                                      checked={
                                        rolePermissions[entity?.name]?.DELETE?.isAllowed
                                      }
                                      disabled={getConfigurablePermission(entity?.name)}
                                      onChange={(e) => {
                                        handleUpdateOrCreatePermission(
                                          e.target.checked,
                                          entity.actions?.DELETE?.permissionId,
                                          rolePermissions[entity?.name]?.DELETE
                                            ?.rolePermissionId
                                        );
                                      }}>
                                      DELETE
                                    </Checkbox>
                                  )}
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      ),
                    },
                  }}
                />
              </IntlProvider>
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
    rolePermissions: role.rolePermissions,
    allRolePermissions: role.allRolePermissions,
    loading: loading.models.role,
  };
})(RolePermissions);

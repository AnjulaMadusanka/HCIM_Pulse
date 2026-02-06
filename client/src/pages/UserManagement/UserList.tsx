import React, { useEffect, useState, useRef } from 'react';
import {
  Card,
  Row,
  Col,
  Button,
  Space,
  Typography,
  Input,
  Alert,
  Badge,
  Popconfirm,
  Tooltip,
} from 'antd';
import { connect } from 'umi';
import { DeleteOutlined } from '@ant-design/icons';
import { hasIn, isEmpty, startCase, toLower } from 'lodash';
import { IntlProvider, enUSIntl } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import type { ColumnsState } from '@ant-design/pro-table';
import UserModal from './Components/UserModal';
import { useAccess, Access } from 'umi';

import type { ProColumns } from '@ant-design/pro-table';
import type { ConnectState } from '@/models/connect';
import type { Dispatch, ConnectProps } from 'umi';
import { useCallback } from 'react';
import { identity, pickBy } from 'lodash';
import { queryUsers } from '@/services/user';
import ProTableEditableField from '@/components/ProTableEditableField';
import { SESSION_KEY } from '@/constants';

type UserListProps = {
  dispatch: Dispatch;
  loading?: boolean;
  users?: any[];
  roleList?: any[];
  isCreatingUser: boolean;
  isUpdatingUser: boolean;
} & ConnectProps;

type User = {
  key: string;
  name: string;
  email: string;
  contact: string;
  country: string;
};

interface ActionType {
  reload: (resetPageIndex?: boolean) => void;
  reloadAndRest: () => void;
  reset: () => void;
  clearSelected?: () => void;
  startEditable: (rowKey: Key) => boolean;
  cancelEditable: (rowKey: Key) => boolean;
}

const initUserObject = {
  id: '',
  firstName: '',
  lastName: '',
  email: '',
  isActive: true,
};

const Users: React.FC<UserListProps> = (props) => {
  const { loading, isUpdatingUser, isCreatingUser, roleList, dispatch } = props;
  const [currentUser, setCurrentUser] = useState(initUserObject);
  const [isNewUserModalOpen, setIsNewUserModalOpen] = useState(false);
  const [keywords, setKeywords] = useState('');
  const access = useAccess();
  const isNew = !!(currentUser && !currentUser.id);
  const ref = useRef<ActionType>();
  const [columnsStateMap, setColumnsStateMap] = useState<Record<string, ColumnsState>>({
    description: {
      show: false,
    },
  });
  const isCreatingOrUpdating = isUpdatingUser || isCreatingUser;

  const { Text } = Typography;
  const USER_SESSION: any = localStorage.getItem(SESSION_KEY);
  const loggedUser: any = JSON.parse(USER_SESSION);

  const handleDelete = async (id: React.Key) => {
    await dispatch({
      type: 'user/delete',
      payload: { id },
      onComplete: () => {
        ref.current?.reloadAndRest();
      },
    });
    await setIsNewUserModalOpen(false);
  };

  const handleSaveOrUpdate = async (values: any) => {
    const userData = {
      email: values?.email,
      firstName: values?.firstName?.trim(),
      lastName: values?.lastName?.trim(),
      roleId: values?.roleId
    }
    if (isNew) {
      setIsNewUserModalOpen(false);
      dispatch({
        type: 'user/create',
        payload: userData,
        onComplete: () => {
          ref.current?.reloadAndRest();
          setCurrentUser(initUserObject);
        },
      });
    } else {
      dispatch({
        type: 'user/update',
        payload: { ...values, id: currentUser.id },
        onComplete: () => {
          ref.current?.reloadAndRest();
          setCurrentUser(initUserObject);
          setIsNewUserModalOpen(false);
        },
      });
    }
  };

  const handleUpdate = async (id: string, data: any, successCallBack: any) => {
    let updatedUserData: any;
    if(hasIn(data, "isActive")) {
      updatedUserData = data;
    } else {
      updatedUserData = pickBy(
        {
          ...data,
          firstName: data?.firstName?.trim(),
          lastName: data?.lastName?.trim(),
        },
        identity
      )
    }
    if(!isEmpty(data)) {
      dispatch({
        type: 'user/update',
        payload: { ...updatedUserData, id },
        onComplete: () => {
          ref.current?.reloadAndRest();
          successCallBack(true, updatedUserData);
        },
      });
    } else {
      successCallBack(true);
    }
  };

  const getRoleName = (value: string) => {
    const currentRole = roleList?.find((role) => role.id === value);
    return (
      <>
        <Text>{startCase(toLower(currentRole?.name))}</Text>
      </>
    );
  };

  const columns: ProColumns[] = [
    {
      title: 'First Name',
      dataIndex: 'firstName',
      valueType: 'text',
      sorter: (a, b) => a.firstName.localeCompare(b.firstName),
      sortDirections: ['descend', 'ascend'],
      formItemProps: {
        rules: [
          {
            required: true,
            message: 'First Name is required',
            whitespace: true,
          },
          {
            min: 3,
            message: 'First name must be contain at least 3 characters',
          },
          {
            max: 25,
            message: 'First name must be up to 25 characters',
          },
        ],
      },
      fieldProps: {
        placeholder: "First Name"
      },
      render: (text, entity, _, action, schema) => (
        <ProTableEditableField
          text={text}
          entity={entity}
          action={action}
          schema={schema}
          onSave={handleUpdate}
        />
      ),
    },
    {
      title: 'Last Name',
      dataIndex: 'lastName',
      valueType: 'text',
      // sorter: (a, b) => a.name.length - b.name.length,
      sorter: (a, b) => a.lastName.localeCompare(b.lastName),
      sortDirections: ['descend', 'ascend'],
      formItemProps: {
        rules: [
          {
            required: true,
            message: 'Last Name is required',
            whitespace: true,
          },
          {
            min: 3,
            message: 'Last name must be contain at least 3 characters',
          },
          {
            max: 25,
            message: 'Last name must be up to 25 characters',
          },
        ],
      },
      fieldProps: {
        placeholder: "Last Name"
      },
      render: (text, entity, _, action, schema) => (
        <ProTableEditableField
          text={text}
          entity={entity}
          action={action}
          schema={schema}
          onSave={handleUpdate}
        />
      ),
    },
    {
      title: 'Role',
      dataIndex: 'roleId',
      valueType: 'select',
      // sortDirections: ['descend', 'ascend'],
      // defaultSortOrder: 'ascend',
      sorter: (a, b) => a.role.localeCompare(b.role),
      formItemProps: {
        rules: [
          {
            required: true,
            message: 'Role is required',
          },
        ],
      },
      fieldProps: {
        placeholder: "Role"
      },
      render: (text, entity, _, action, schema) => (
        <ProTableEditableField
          text={text}
          entity={entity}
          action={action}
          schema={schema}
          render={getRoleName}
          getOptions={async () =>
            roleList?.map((role) => ({
              label: startCase(toLower(role.name)),
              value: role.id,
            }))
          }
          onSave={handleUpdate}
        />
      ),
    },
    {
      title: 'Status',
      dataIndex: 'isActive',
      filterMultiple: false,
      sorter: (a, b) => a.status - b.status,
      formItemProps: {
        rules: [
          {
            required: true,
            message: 'Status is required',
          },
        ],
      },
      fieldProps: {
        placeholder: "Status"
      },
      render: (text, entity, _, action, schema) => {
        if (loggedUser.id !== entity.id) {
          return (
            <ProTableEditableField
              text={text}
              entity={entity}
              action={action}
              schema={schema}
              render={(value) => (
                <Space>
                  <Badge status={value ? 'success' : 'warning'} />
                  <Text>{value ? 'Active' : 'Inactive'}</Text>
                </Space>
              )}
              getOptions={() => {
                return [
                  {
                    value: true,
                    label: 'Active',
                  },
                  {
                    value: false,
                    label: 'Inactive',
                  },
                ];
              }}
              onSave={handleUpdate}
            />
          );
        } else {
          return (
            <Space>
              <Badge status="success" />
              <Text type="secondary">Active</Text>
            </Space>
          );
        }
      },
    },

    {
      title: 'Email',
      dataIndex: 'email',
      valueType: 'text',
      formItemProps: {
        rules: [
          {
            required: true,
            message: 'Email is required',
          },
          {
            type: 'email',
          },
          {
            max: 100,
            message: 'Email must be up to 100 characters',
          },
        ],
      },
      fieldProps: {
        placeholder: "Email"
      },
      render: (text, entity, _, action, schema) => (
        <ProTableEditableField
          text={text}
          entity={entity}
          action={action}
          schema={schema}
          onSave={handleUpdate}
        />
      ),
    },
    {
      title: 'Actions',
      dataIndex: 'actions',
      fixed: 'right',
      width: 75,
      render: (_, record: { key: React.Key }) => (
        // users && users.length >= 1 ? (
        <Space style={{ width: '100%', justifyContent: 'center' }}>
          <Tooltip title="Delete" placement='topLeft'>
            <Popconfirm
              placement="topRight"
              title="Are you sure you want to delete this user?"
              okText="Yes"
              cancelText="No"
              onConfirm={() => {
                handleDelete(record.key);
              }}>
              <DeleteOutlined style={{ color: '#C70039 ' }} />
            </Popconfirm>
          </Tooltip>
        </Space>
      ),
      // ) : null,
    },
  ];

  const fetchRoleList = useCallback(() => {
    dispatch({
      type: 'role/fetchRoleList',
      payload: {},
    });
  }, [dispatch]);

  useEffect(() => {
    fetchRoleList();
  }, [fetchRoleList]);

  const showNewUserModal = () => {
    setIsNewUserModalOpen(true);
  };

  const handleUserModalSave = () => {
    setIsNewUserModalOpen(false);
  };

  const handleUserModalCancel = () => {
    setIsNewUserModalOpen(false);
    setCurrentUser(initUserObject);
    // setOperation(null);
  };

  let tableData = [];
  const requst = async (params: any, sort: any, filter: any) => {
    const queryOptions = {
      params, // pagesize ,currentpage, keywords
      sort,
      filter,
      type: 'userList',
    };
    const query = pickBy(queryOptions, identity);
    const res = await queryUsers(query);

    const data = res?.data?.data;
    tableData = data?.result?.map(
      ({ id, firstName, lastName, email, role: userRole, isActive }: any) => {
        const finalData = {
          key: id,
          name: `${firstName} ${lastName}`,
          role: `${userRole?.name}`,
          roleId: userRole.id,
          email,
          status: isActive,
          isActive: Boolean(isActive),
          firstName: firstName?.trim(),
          lastName: lastName?.trim(),
          id,
          userRole,
        };
        return {
          ...finalData,
        };
      }
    );

    return {
      data: tableData,
      success: true,
      total: data?.totalUsers,
    };
  };

  return (
    <>
      <Access
        accessible={access.canViewUserManagement}
        fallback={<Alert message="Access Denied" banner />}>
        <Row>
          <Col span={24}>
            <Card
              title="Users"
              headStyle={{
                fontSize: "16pt"
              }}
              bordered={false}
              extra={
                <Button type="primary" disabled={loading} onClick={showNewUserModal}>
                  Add User
                </Button>
              }>
              <IntlProvider value={enUSIntl}>
                <ProTable<{}, { keywords: string }>
                  columns={columns}
                  params={{ keywords }}
                  request={requst}
                  onRequestError={(err) => {
                    console.log('err', err);
                  }}
                  loading={isCreatingOrUpdating || loading}
                  actionRef={ref}
                  rowKey="key"
                  scroll={{ x: "max-content" }}
                  toolBarRender={(action) => [
                    <Input.Search
                      style={{
                        width: 500,
                        fontSize: 12,
                      }}
                      defaultValue={keywords}
                      onSearch={(value) => {
                        setKeywords(value);
                        ref.current?.reset();
                      }}
                      placeholder={
                        'Search Users by First Name, Last Name, Role, Status or Email'
                      }
                      onChange={async (e) => {
                        await new Promise((resolve) => setTimeout(resolve, 1000));
                        ref?.current?.reset();
                        setKeywords(e?.target.value ? e?.target.value : '');
                      }}
                    />,
                  ]}
                  dateFormatter="string"
                  search={false}
                  pagination={{
                    showTotal: (total, range) => (
                      <div>{`showing ${range[0]}-${range[1]} of ${total} total items`}</div>
                    ),
                    defaultPageSize: 10,
                    showSizeChanger: true,
                  }}
                  columnsStateMap={columnsStateMap}
                  onColumnsStateChange={(map) => setColumnsStateMap(map)}
                />
              </IntlProvider>
              <UserModal
                visible={isNewUserModalOpen}
                onOk={handleUserModalSave}
                onCancel={handleUserModalCancel}
                roles={roleList}
                user={currentUser}
                handleSubmit={handleSaveOrUpdate}
                dispatch={dispatch}
                isCreatingOrUpdating={isCreatingOrUpdating}
              />
            </Card>
          </Col>
        </Row>
      </Access>
    </>
  );
};

export default connect(({ role, user, loading }: ConnectState) => {
  return {
    users: user.users,
    roleList: role.roleList,
    loading: loading.effects['user/fetch'],
    isCreatingUser: loading.effects['user/create'],
    isUpdatingUser: loading.effects['user/update'],
  };
})(Users);

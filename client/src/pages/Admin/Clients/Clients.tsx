import React, { useState, useRef } from 'react';
import {
  Alert,
  Button,
  Card,
  Col,
  Input,
  Layout,
  Row,
  Space,
  Popconfirm,
  Tooltip,
} from 'antd';
import { Access, useAccess } from 'umi';
import { AddClientModal } from './components/AddClientModal';
import type { Dispatch, ConnectProps } from 'umi';
import { connect } from 'umi';
import type { ConnectState } from '@/models/connect';
import { ColumnsState, ProColumns } from '@ant-design/pro-table';
import { DeleteOutlined } from '@ant-design/icons';
import { IntlProvider, enUSIntl } from '@ant-design/pro-table';
import { identity, isEmpty, pickBy } from 'lodash';
import { queryClients } from '@/services/client';
import ProTable from '@ant-design/pro-table';
import ProTableEditableField from '@/components/ProTableEditableField';
import "./client.less"

type ClientProps = {
  dispatch: Dispatch;
  clietns?: any[];
  clientList?: any[];
  loading?: boolean;
  isCreatingClient: boolean;
  isUpdatingClient: boolean;
} & ConnectProps;

type Client = {
  id: string;
  clientName: string;
};
interface ActionType {
  reload: (resetPageIndex?: boolean) => void;
  reloadAndRest: () => void;
  reset: () => void;
  clearSelected?: () => void;
  startEditable: (rowKey: Key) => boolean;
  cancelEditable: (rowKey: Key) => boolean;
}

const Clients: React.FC<ClientProps> = (props) => {
  const { dispatch, loading, clientList } = props;
  const access = useAccess();
  const ref = useRef<ActionType>();

  const [searchKeyword, setSearchKeyword] = useState<string>('');
  const [isOpenModal, setIsOpenModal] = useState<boolean>(false);
  const [columnsStateMap, setColumnsStateMap] = useState<Record<string, ColumnsState>>({
    description: {
      show: false,
    },
  });

  const columns: ProColumns[] = [
    {
      title: 'Client Name',
      valueType: 'text',
      dataIndex: 'clientName',
      render: (text, entity, _, action, schema) => (
        <ProTableEditableField
          text={text}
          entity={entity}
          action={action}
          schema={schema}
          onSave={updateClient}
        />
      ),
      sorter: (a, b) => a.clientName.localeCompare(b.clientName),
      sortDirections: ['descend', 'ascend'],
      formItemProps: {
        rules: [
          {
            required: true,
            whitespace: true,
            message: 'Client name is required',
          },
        ],
      },
      fieldProps: {
        placeholder: "Client Name"
      },
    },
    {
      title: 'Actions',
      dataIndex: 'actions',
      fixed: 'right',
      width: 75,
      render: (_, record: { key: React.Key }) => (
        <Space className='client-action-column'>
          <Tooltip title="Delete" placement='topLeft'>
            <Popconfirm
              placement="topRight"
              title="Are you sure you want to delete this client?"
              okText="Yes"
              cancelText="No"
              onConfirm={() => {
                handleDelete(record);
              }}>
              <DeleteOutlined className={"client-delete-icon"} />
            </Popconfirm>
          </Tooltip>
        </Space>
      ),
    },
  ];
  const handleOnClickAddClientButton = () => {
    setIsOpenModal(true);
  };

  const handleCloseModal = () => {
    setIsOpenModal(false);
  };

  const onSearch = (keyword: any) => {
    setSearchKeyword(keyword);
    ref.current?.reset();
    ref.current?.reload();
  };

  const handleDelete = async (records: any) => {
    const id = records.id;
    await dispatch({
      type: 'client/delete',
      payload: { id },
      onComplete: () => {
        ref.current?.reload();
      },
    });
  };
  const updateClient = async (key: any, values: any, successCallBack: any) => {
    const clientData = pickBy({
      clientName: values?.clientName?.trim(),
    });
    if(!isEmpty(values)) {
      await dispatch({
        type: 'client/update',
        payload: {
          id: key,
          clientName: clientData?.clientName,
        },
        onComplete: () => {
          setIsOpenModal(false);
          successCallBack(true, clientData);
          ref.current?.reload();
        },
      });
    } else {
      successCallBack(true);
    }
  };

  const handleSave = async (values: any) => {
    const clientData = pickBy({
      clientName: values?.clientName?.trim(),
    });
    await dispatch({
      type: 'client/create',
      payload: clientData,
      onComplete: () => {
        setIsOpenModal(false);
        ref.current?.reload();
        ref.current?.reset();
      },
    });
  };

  let tableData: any = [];
  const request = async (params: any, sort: any, filter: any) => {
    const queryOptions = {
      params,
      sort,
      filter,
      type: 'clientList',
    };
    const query = pickBy(queryOptions, identity);
    const response = await queryClients(query);
    const data = response.data.data;
    tableData = data?.result?.map(({ id, clientName }: any) => {
      const finalData = {
        id: id,
        clientName: clientName?.trim(),
      };
      return {
        ...finalData,
      };
    });
    if (params.current !== 1 && isEmpty(tableData)) {
      ref.current?.reset();
    }
    return {
      data: tableData,
      success: true,
      total: data?.total,
    };
  };

  return (
    <Layout>
      <Access
        accessible={access.canViewDashboard}
        fallback={<Alert message="Access Denied" />}>
        <Row>
          <Col span={24}>
            <Card
              title={'Clients'}
              headStyle={{
                fontSize: "16pt"
              }}
              bordered={false}
              extra={
                <Button type="primary" onClick={handleOnClickAddClientButton}>
                  Add Client
                </Button>
              }>
              <IntlProvider value={enUSIntl}>
                <ProTable<Client>
                  search={false}
                  columns={columns}
                  params={{ searchKeyword }}
                  request={request}
                  onRequestError={(err) => {
                    console.log('Error:', err);
                  }}
                  rowKey="id"
                  scroll={{ x: "max-content" }}
                  actionRef={ref}
                  toolBarRender={(action) => [
                    <Input.Search
                      className='client-search-bar'
                      defaultValue={searchKeyword}
                      onSearch={onSearch}
                      placeholder="Search Client by Name"
                      onChange={async (e) => {
                        await new Promise((resolve) => setTimeout(resolve, 1000));
                        ref?.current?.reset();
                        setSearchKeyword(e?.target.value ? e?.target.value : '');
                      }}
                    />,
                  ]}
                  dateFormatter="string"
                  pagination={{
                    showTotal: (total, range) => (
                      <div>{`showing ${range[0]} - ${range[1]} of ${total} total items`}</div>
                    ),
                    defaultPageSize: 10,
                    showSizeChanger: true,
                  }}
                  columnsStateMap={columnsStateMap}
                  onColumnsStateChange={(map) => setColumnsStateMap(map)}
                />
              </IntlProvider>
            </Card>
          </Col>
        </Row>
        <AddClientModal
          visible={isOpenModal}
          onCancle={handleCloseModal}
          handleSubmit={handleSave}
        />
      </Access>
    </Layout>
  );
};

export default connect(({ client, loading }: ConnectState) => {
  return {
    clients: client.clients,
    loading: loading.models.client,
    isCreatingClient: loading.effects['client/create'],
    isUpdatingClient: loading.effects['client/update'],
    clientList: client.clients,
  };
})(Clients);

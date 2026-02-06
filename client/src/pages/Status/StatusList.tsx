import React, { useState, useRef } from 'react';
import { Card, Row, Col, Button, Space, Input, Alert, Popconfirm, Tooltip } from 'antd';
import { connect } from 'umi';
import { DeleteOutlined } from '@ant-design/icons';
import { isEmpty } from 'lodash';
import { IntlProvider, enUSIntl } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import type { ColumnsState } from '@ant-design/pro-table';
import StatusModal from './Components/StatusModal';
import { Access } from 'umi';
import type { ProColumns } from '@ant-design/pro-table';
import type { ConnectState } from '@/models/connect';
import type { Dispatch, ConnectProps } from 'umi';
import { identity, pickBy } from 'lodash';
import { query as queryStatus } from '@/services/status';
import moment from 'moment';
import ProTableEditableField from '@/components/ProTableEditableField';

type StatusListProps = {
  dispatch: Dispatch;
  loading?: boolean;
  statusList?: any[];
  isCreatingStatus: boolean;
  isUpdatingStatus: boolean;
} & ConnectProps;

type Status = {
  id: string;
  year: string;
  month: string;
  value: number;
};

interface ActionType {
  reload: (resetPageIndex?: boolean) => void;
  reloadAndRest: () => void;
  reset: () => void;
  clearSelected?: () => void;
  startEditable: (rowKey: Key) => boolean;
  cancelEditable: (rowKey: Key) => boolean;
}

const initStatusObject: Status = {
  id: '',
  year: '',
  month: '',
  value: 0,
};

const StatusList: React.FC<StatusListProps> = (props) => {
  const { isUpdatingStatus, isCreatingStatus, dispatch } = props;
  const [currentStatus, setCurrentStatus] = useState(initStatusObject);
  const [isNewStatusModalOpen, setIsNewStatusModalOpen] = useState(false);
  const [keywords, setKeywords] = useState('');
  const isNew = !!(currentStatus && !currentStatus.id);
  const ref = useRef<ActionType>();
  const [columnsStateMap, setColumnsStateMap] = useState<Record<string, ColumnsState>>({
    description: {
      show: true,
    },
  });
  const isCreatingOrUpdating = isUpdatingStatus || isCreatingStatus;

  const handleDelete = async (records: any) => {
    const id = records.id;
    await dispatch({
      type: 'status/delete',
      payload: { id },
      onComplete: () => {
        ref.current?.reload();
        setIsNewStatusModalOpen(false);
      },
    });
  };
  const handleUpdate = async (id: string, data: any, successCallBack: any) => {
    const updatedStatusData = pickBy(
      {
        name: data?.name?.trim(),
        description: data?.description?.trim(),
        colorCode: data?.colorCode,
      },
      identity
    );
    if(!isEmpty(data)) {
      dispatch({
        type: 'status/update',
        payload: { ...updatedStatusData, id },
        onComplete: () => {
          ref.current?.reload();
          successCallBack(true, updatedStatusData);
        },
      });
    } else {
      successCallBack(true);
    }
  };

  const handleSaveOrUpdate = async (values: any) => {
    const saveData = {
      name: values?.name?.trim(),
      description: values?.description?.trim(),
      colorCode: values?.colorCode,
      date: moment(values?.date).endOf('month').unix(),
    };
    if (isNew) {
      dispatch({
        type: 'status/create',
        payload: saveData,
        onComplete: () => {
          ref.current?.reloadAndRest();
          setCurrentStatus(initStatusObject);
          setIsNewStatusModalOpen(false);
        },
      });
    } else {
      dispatch({
        type: 'status/update',
        payload: { ...saveData, id: currentStatus.id },
        onComplete: () => {
          ref.current?.reloadAndRest();
          setCurrentStatus(initStatusObject);
          setIsNewStatusModalOpen(false);
        },
      });
    }
  };

  const columns: ProColumns[] = [
    {
      title: 'Status Name',
      dataIndex: 'name',
      sorter: (a, b) => a.name.localeCompare(b.name),
      sortDirections: ['descend', 'ascend'],
      valueType: 'text',
      formItemProps: {
        rules: [
          {
            required: true,
            message: 'Status name is required',
          },
        ],
      },
      fieldProps: {
        placeholder: "Status Name"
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
      title: 'Description',
      dataIndex: 'description',
      sortDirections: ['descend', 'ascend'],
      sorter: (a, b) => a.description.localeCompare(b.description),
      valueType: 'text',
      formItemProps: {
        rules: [
          {
            required: true,
            message: 'Description is required',
          },
        ],
      },
      fieldProps: {
        placeholder: "Description"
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
      title: 'Color',
      dataIndex: 'colorCode',
      sortDirections: ['descend', 'ascend'],
      // sorter: (a, b) => a.color.localeCompare(b.color),
      valueType: 'color',
      formItemProps: {
        rules: [
          {
            required: true,
            message: 'Color code is required',
          },
        ],
      },
      fieldProps: {
        placeholder: "Color"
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
        <Space style={{ width: '100%', justifyContent: 'center' }}>
          <Tooltip title="Delete" placement='topLeft'>
            <Popconfirm
              placement="topRight"
              title="Are you sure you want to delete this status?"
              okText="Yes"
              cancelText="No"
              onConfirm={() => {
                handleDelete(record);
              }}>
              <DeleteOutlined style={{ color: '#C70039 ' }} />
            </Popconfirm>
          </Tooltip>
        </Space>
      ),
    },
  ];

  const showNewStatusModal = () => {
    setIsNewStatusModalOpen(true);
  };

  const handleStatusModalSave = () => {
    setIsNewStatusModalOpen(false);
  };

  const handleStatusModalCancel = () => {
    setIsNewStatusModalOpen(false);
    setCurrentStatus(initStatusObject);
    // setOperation(null);
  };

  let tableData = [];
  const requst = async (params: any, sort: any, filter: any) => {
    const queryOptions = {
      params, // pagesize ,currentpage, keywords
      sort,
      filter,
      type: 'statusList',
    };
    const query = pickBy(queryOptions, identity);
    const res = await queryStatus(query);

    const data = res?.data?.data;
    tableData = data?.result?.map(({ id, name, description, colorCode }: any) => {
      const finalData = {
        key: id,
        id,
        name,
        description,
        colorCode,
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
      total: data?.totalStatus,
    };
  };

  return (
    <>
      <Access accessible={true} fallback={<Alert message="Access Denied" banner />}>
        <Row>
          <Col span={24}>
            <Card
              title="Statuses"
              headStyle={{
                fontSize: "16pt"
              }}
              bordered={false}
              extra={
                <Button type="primary" onClick={showNewStatusModal}>
                  Add Status
                </Button>
              }>
              <IntlProvider value={enUSIntl}>
                {/* {loading ? (
                  <SkeletonTable
                    loading={true}
                    active={true}
                    rowCount={5}
                    columnCount={6}
                  />
                ) : (
                  )} */}
                <ProTable<{}, { keywords: string }>
                  columns={columns}
                  params={{ keywords }}
                  request={requst}
                  onRequestError={(err) => {
                    console.log('err', err);
                  }}
                  actionRef={ref}
                  rowKey="key"
                  scroll={{ x: "max-content" }}
                  toolBarRender={(action) => [
                    <Input.Search
                      style={{
                        width: 300,
                      }}
                      defaultValue={keywords}
                      onSearch={(value) => {
                        setKeywords(value);
                        ref.current?.reset();
                        ref.current?.reload();
                      }}
                      placeholder={'Search Status by Name'}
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
              <StatusModal
                visible={isNewStatusModalOpen}
                onOk={handleStatusModalSave}
                onCancel={handleStatusModalCancel}
                status={currentStatus}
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

export default connect(({ status, loading }: ConnectState) => {
  return {
    statusList: status.statusList,
    loading: loading.models.status,
    isCreatingStatus: loading.effects['status/create'],
    isUpdatingStatus: loading.effects['status/update'],
  };
})(StatusList);

import ProTableEditableField from '@/components/ProTableEditableField';
import { ConnectState } from '@/models/connect';
import { queryDivisionList } from '@/services/division';
import { DeleteOutlined } from '@ant-design/icons';
import ProTable, { ProColumns } from '@ant-design/pro-table';
import { Alert, Button, Card, Col, Input, Popconfirm, Row, Space, Tooltip } from 'antd';
import { identity, isEmpty, pickBy } from 'lodash';
import React, { useRef, useState } from 'react';
import { connect, Access, useAccess, Dispatch, ConnectProps } from 'umi';
import DivisionModal from './Components/DivisionModal';

interface ActionType {
  reload: (resetPageIndex?: boolean) => void;
  reloadAndRest: () => void;
  reset: () => void;
  clearSelected?: () => void;
  startEditable: (rowKey: Key) => boolean;
  cancelEditable: (rowKey: Key) => boolean;
}

type DivisionListProps = {
  dispatch: Dispatch;
  loading?: boolean;
  divisionList: {
    result: Division[];
    total: number;
  };
  isCreatingDivision: boolean;
  isUpdatingDivision: boolean;
  isFetchingDivisions: boolean;
  isDeletingDivisions: boolean;
} & ConnectProps;

type Division = {
  id: string;
  name: string;
};

const DivisionList: React.FC<DivisionListProps> = (props) => {
  const {
    dispatch,
    // divisionList,
    isUpdatingDivision,
    isCreatingDivision,
    isFetchingDivisions,
    isDeletingDivisions,
  } = props;

  const [keywords, setKeywords] = useState('');
  const ref = useRef<ActionType>();

  const isCreatingOrUpdating = isUpdatingDivision || isCreatingDivision;

  const columns: ProColumns[] = [
    {
      title: 'Division Name',
      dataIndex: 'name',
      valueType: 'text',
      render: (text, entity, _, action, schema) => (
        <ProTableEditableField
          text={text}
          entity={entity}
          action={action}
          schema={schema}
          onSave={updateDivision}
        />
      ),
      sorter: (a, b) => a.name.localeCompare(b.name),
      sortDirections: ['descend', 'ascend'],
      formItemProps: {
        rules: [
          {
            required: true,
            whitespace: true,
            message: 'Division name is required',
          },
        ],
      },
      fieldProps: {
        placeholder: 'Division Name',
      },
    },
    {
      title: 'Actions',
      valueType: 'option',
      dataIndex: 'actions',
      fixed: 'right',
      width: 75,
      // editable: false,
      render: (_, record: { key: React.Key }) => {
        return (
          <Space style={{ width: '100%', justifyContent: 'center' }}>
            <Tooltip title="Delete" placement="topLeft">
              <Popconfirm
                key="popconfirm"
                title={`Are you sure you want to delete this division?`}
                okText="Yes"
                cancelText="No"
                placement="topRight"
                onConfirm={() => deleteDivision(record)}>
                <DeleteOutlined style={{ color: '#C70039 ' }} />
              </Popconfirm>
            </Tooltip>
          </Space>
        );
      },
    },
  ];

  const showNewDivisionModal = () => {
    setOpenNewModal(true);
  };

  const fetchDivisionList = async (params: any, sort: any, filter: any) => {
    const queryOptions = {
      ...params, // pagesize ,currentpage, keywords
      sort,
      filter,
    };
    const query = pickBy(queryOptions, identity);
    const res = await queryDivisionList(query);
    const data = res?.data?.data;
    const tableData = data?.result?.map((division: Division) => {
      const finalData = {
        id: division?.id,
        name: division?.name?.trim()
      }
      return { ...finalData }
    })
    if (params.current !== 1 && isEmpty(tableData)) {
      ref.current?.reset();
    }
    return {
      data: tableData,
      success: true,
      total: data.total,
    };
  };

  const handleCreateDivison = async (values: any) => {
    const formattedDivData = {
      name: values?.name?.trim(),
    };
    await dispatch({
      type: 'division/create',
      payload: formattedDivData,
      onComplete: () => {
        ref.current?.reloadAndRest();
        setOpenNewModal(false);
      },
    });
  };

  const updateDivision = async (key: any, values: any, successCallBack: any) => {
    const updatedData = pickBy(
      {
        name: values?.name?.trim(),
      },
      identity
    );
    console.log(updatedData);
    if (!isEmpty(values)) {
      const params = {
        payload: {
          ...updatedData,
          id: key,
        },
        type: 'division/update',
        onComplete: () => {
          ref.current?.reload();
          successCallBack(true, updatedData);
        },
      };
      await dispatch(params);
    } else {
      successCallBack(true);
    }
  };

  const deleteDivision = (record: any) => {
    const params = {
      payload: { id: record.id },
      type: 'division/delete',
      onComplete: () => {
        ref.current?.reload();
      },
    };
    dispatch(params);
  };

  const handleCreateDivisonModalCancel = () => setOpenNewModal(false);

  const handleDivisionModalOk = () => setOpenNewModal(false);

  const [openNewModal, setOpenNewModal] = useState(false);

  const access = useAccess();

  return (
    <Access
      accessible={access.canViewDashboard}
      fallback={<Alert message="Access Denied" banner />}>
      <Row>
        <Col span={24}>
          <Card
            title="Divisions"
            headStyle={{
              fontSize: '16pt',
            }}
            bordered={false}
            extra={
              <Button type="primary" onClick={showNewDivisionModal}>
                Add Division
              </Button>
            }>
            <ProTable<Division>
              columns={columns}
              params={{ keywords }}
              request={fetchDivisionList}
              onRequestError={(err) => {
                console.log('err', err);
              }}
              rowKey="id"
              scroll={{ x: 'max-content' }}
              actionRef={ref}
              toolBarRender={(action) => {
                return [
                  <Input.Search
                    style={{
                      width: 300,
                    }}
                    defaultValue={keywords}
                    onSearch={(value) => {
                      setKeywords(value);
                      ref.current?.reloadAndRest();
                    }}
                    placeholder={'Search Division by Name'}
                    onChange={async (e) => {
                      await new Promise((resolve) => setTimeout(resolve, 1000));
                      ref?.current?.reset();
                      setKeywords(e?.target.value ? e?.target.value : '');
                    }}
                  />,
                ];
              }}
              dateFormatter="string"
              search={false}
              pagination={{
                showTotal: (total, range) => (
                  <div>{`showing ${range[0]}-${range[1]} of ${total} total items`}</div>
                ),
                defaultPageSize: 10,
                showSizeChanger: true,
              }}
            />
          </Card>
        </Col>
      </Row>
      <DivisionModal
        visible={openNewModal}
        onOk={handleDivisionModalOk}
        onCancel={handleCreateDivisonModalCancel}
        handleSubmit={handleCreateDivison}
        isCreatingOrUpdating={isCreatingOrUpdating}
      />
    </Access>
  );
};

export default connect(({ division, loading }: ConnectState) => {
  return {
    divisionList: division.divisions,
    isFetchingDivisions: loading.effects['division/fetch'],
    isDeletingDivisions: loading.effects['division/delete'],
  };
})(DivisionList);

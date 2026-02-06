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
  Popconfirm,
  Tooltip,
} from 'antd';
import { connect } from 'umi';
import { DeleteOutlined } from '@ant-design/icons';
import { IntlProvider, enUSIntl } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import type { ColumnsState } from '@ant-design/pro-table';
import TargetModal from './Components/TargetModal';
// import SkeletonTable from '@/components/Skeleton/Table';
import { useAccess, Access } from 'umi';

import type { ProColumns } from '@ant-design/pro-table';
import type { ConnectState } from '@/models/connect';
import type { Dispatch, ConnectProps } from 'umi';
import { useCallback } from 'react';
import { identity, isEmpty, pickBy } from 'lodash';
import { query as queryTargets } from '@/services/target';
import moment from 'moment';
import ProTableEditableField from '@/components/ProTableEditableField';
import { getMonthsList, getYearsList } from '@/utils/utils';

moment.locale('en');

type TargetListProps = {
  dispatch: Dispatch;
  loading?: boolean;
  targets?: any[];
  divisions?: any;
  isCreatingTarget: boolean;
  isUpdatingTarget: boolean;
  isFetchingTargets: boolean;
  isFetchingDivisions: boolean;
} & ConnectProps;

type Target = {
  key: string;
  divisionId: string;
  year: string;
  month: string;
  value: string;
};

interface ActionType {
  reload: (resetPageIndex?: boolean) => void;
  reloadAndRest: () => void;
  reset: () => void;
  clearSelected?: () => void;
  startEditable: (rowKey: Key) => boolean;
  cancelEditable: (rowKey: Key) => boolean;
}

let TargetList: Target[] = [];

const initTargetObject = {
  id: '',
  divisionId: '',
  year: '',
  month: '',
  value: 0,
};

const Targets: React.FC<TargetListProps> = (props) => {
  const {
    loading,
    isUpdatingTarget,
    isCreatingTarget,
    divisions,
    dispatch,
    isFetchingTargets,
    isFetchingDivisions,
  } = props;
  const [currentTarget, setCurrentTarget] = useState(initTargetObject);
  const [targetData, setTargetData] = useState([]);
  const [isNewTargetModalOpen, setIsNewTargetModalOpen] = useState(false);
  const [keywords, setKeywords] = useState('');
  const access = useAccess();
  const isNew = !!(currentTarget && !currentTarget.id);
  const ref = useRef<ActionType>();
  const [columnsStateMap, setColumnsStateMap] = useState<Record<string, ColumnsState>>({
    description: {
      show: false,
    },
  });
  const isCreatingOrUpdating = isUpdatingTarget || isCreatingTarget;

  const { Text } = Typography;

  const handleEdit = async (record: any) => {
    await setCurrentTarget(record);
    // await setCurrentTarget(users.find((item) => item.id === id));
    await setIsNewTargetModalOpen(true);
  };

  const handleDelete = async (id: React.Key) => {
    await dispatch({
      type: 'target/delete',
      payload: { id },
      onComplete: () => {
        ref.current?.reload();
      },
    });
    await setIsNewTargetModalOpen(false);
  };

  const handleUpdate = async (id: string, data: any, successCallBack: any) => {
    if (!isEmpty(data)) {
      const curentObject: any = targetData?.find((element: any) => element?.id === id);

      const year = data?.year || curentObject?.year;
      const month = data?.month
        ? moment(data?.month, 'MM').format('MMMM')
        : curentObject?.month;

      const payload = {
        id,
        divisionId: data.divisionId,
        date: moment.utc(`${year}/${month}`).startOf('month').unix(),
        value: data.value,
      };

      dispatch({
        type: 'target/update',
        payload,
        onComplete: () => {
          ref.current?.reload();
          setCurrentTarget(initTargetObject);
          successCallBack(true);
        },
      });
    } else {
      successCallBack(true)
    }
  };

  const handleSaveOrUpdate = async (values: any) => {
    const saveData = {
      ...values,
      date: moment.utc(values?.date).startOf('month').unix(),
    };
    if (isNew) {
      dispatch({
        type: 'target/create',
        payload: saveData,
        onComplete: () => {
          ref.current?.reloadAndRest();
          setCurrentTarget(initTargetObject);
          setIsNewTargetModalOpen(false);
        },
      });
    } else {
      dispatch({
        type: 'target/update',
        payload: { ...saveData, id: currentTarget.id },
        onComplete: () => {
          ref.current?.reloadAndRest();
          setCurrentTarget(initTargetObject);
          setIsNewTargetModalOpen(false);
        },
      });
    }
  };

  const columns: ProColumns[] = [
    {
      title: 'Division',
      dataIndex: 'divisionId',
      valueType: 'select',
      formItemProps: {
        rules: [
          {
            required: true,
            message: 'Division is required',
          },
        ],
      },
      fieldProps: {
        placeholder: 'Division',
      },
      render: (text, entity, _, action, schema) => (
        <ProTableEditableField
          text={text}
          entity={entity}
          action={action}
          schema={schema}
          onSave={handleUpdate}
          getOptions={async () =>
            divisions.result.map((div) => ({ label: div.name, value: div.id }))
          }
        />
      ),
      sorter: (a, b) => a.divisionName.localeCompare(b.divisionName),
      sortDirections: ['descend', 'ascend'],
    },
    {
      title: 'Month',
      dataIndex: 'month',
      sortDirections: ['descend', 'ascend'],
      sorter: (a, b) => a.month.localeCompare(b.month),
      valueType: 'select',
      formItemProps: {
        rules: [
          {
            required: true,
            message: 'Target month is required',
          },
        ],
      },
      fieldProps: {
        placeholder: 'Month',
      },
      render: (text, entity, _, action, schema) => (
        <ProTableEditableField
          text={text}
          entity={entity}
          action={action}
          schema={schema}
          onSave={handleUpdate}
          getOptions={getMonthsList}
        />
      ),
    },
    {
      title: 'Year',
      dataIndex: 'year',
      sortDirections: ['descend', 'ascend'],
      sorter: (a, b) => a.year.localeCompare(b.year),
      valueType: 'select',
      formItemProps: {
        rules: [
          {
            required: true,
            message: 'Target year is required',
          },
        ],
      },
      fieldProps: {
        placeholder: 'Year',
      },
      render: (text, entity, _, action, schema) => (
        <ProTableEditableField
          text={text}
          entity={entity}
          action={action}
          schema={schema}
          onSave={handleUpdate}
          getOptions={getYearsList}
        />
      ),
    },
    {
      title: 'Target',
      dataIndex: 'value',
      sortDirections: ['descend', 'ascend'],
      sorter: (a, b) => a?.value - b?.value,
      valueType: 'money',
      formItemProps: {
        rules: [
          {
            required: true,
            message: 'Target value is required',
          },
        ],
      },
      fieldProps: {
        placeholder: 'Target',
        style: {
          minWidth: 150,
        },
      },
      render: (text, entity, _, action, schema) => (
        <ProTableEditableField
          text={`$ ${text}`}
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
          <Tooltip title="Delete" placement="topLeft">
            <Popconfirm
              placement="topRight"
              title="Are you sure you want to delete this target?"
              okText="Yes"
              cancelText="No"
              onConfirm={() => handleDelete(record.key)}>
              <DeleteOutlined style={{ color: '#C70039 ' }} />
            </Popconfirm>
          </Tooltip>
        </Space>
      ),
    },
  ];

  const fetchDivisions = useCallback(() => {
    dispatch({
      type: 'division/fetch',
      payload: { current: 1, pageSize: 10, keywords: '', sort: {} },
    });
  }, [dispatch]);

  useEffect(() => {
    fetchDivisions();
  }, [fetchDivisions]);

  const showNewTargetModal = () => {
    setIsNewTargetModalOpen(true);
  };

  const handleTargetModalSave = () => {
    setIsNewTargetModalOpen(false);
  };

  const handleTargetModalCancel = () => {
    setIsNewTargetModalOpen(false);
    setCurrentTarget(initTargetObject);
    // setOperation(null);
  };

  let tableData = [];
  const requst = async (params: any, sort: any, filter: any) => {
    const queryOptions = {
      params, // pagesize ,currentpage, keywords
      sort,
      filter,
      type: 'targetList',
    };
    const query = pickBy(queryOptions, identity);
    const res = await queryTargets(query);

    const data = res?.data?.data;

    tableData = data?.result?.map(({ id, divisionId, date, division, value }: any) => {
      const finalData = {
        key: id,
        id,
        divisionId,
        divisionName: division?.name,
        year: moment.unix(date).format('YYYY'),
        month: moment.unix(date).format('MMMM'),
        date,
        value,
      };
      return {
        ...finalData,
      };
    });
    if (params.current !== 1 && isEmpty(tableData)) {
      ref.current?.reset();
    }
    setTargetData(tableData);

    return {
      data: tableData,
      success: true,
      total: data?.totalTargets,
    };
  };

  return (
    <>
      <Access accessible={true} fallback={<Alert message="Access Denied" banner />}>
        <Row>
          <Col span={24}>
            <Card
              title="Targets"
              headStyle={{
                fontSize: "16pt"
              }}
              bordered={false}
              loading={isFetchingTargets || isFetchingDivisions}
              extra={
                <Button type="primary" onClick={showNewTargetModal}>
                  Add Target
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
                  scroll={{ x: 'max-content' }}
                  toolBarRender={(action) => [
                    <Input.Search
                      style={{
                        width: 400,
                      }}
                      defaultValue={keywords}
                      onSearch={(value) => {
                        setKeywords(value);
                        ref.current?.reset();
                        ref.current?.reload();
                      }}
                      onChange={async (e) => {
                        await new Promise((resolve) => setTimeout(resolve, 1000));
                        ref?.current?.reset();
                        setKeywords(e?.target.value ? e?.target.value : '');
                      }}
                      placeholder={'Search Targets by Division, Month, Year or Target'}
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
              <TargetModal
                visible={isNewTargetModalOpen}
                onOk={handleTargetModalSave}
                onCancel={handleTargetModalCancel}
                divisions={divisions}
                target={currentTarget}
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

export default connect(({ target, division, loading }: ConnectState) => {
  return {
    targets: target.targets,
    divisions: division.divisions,
    loading: loading.models.target,
    isCreatingTarget: loading.effects['target/create'],
    isUpdatingTarget: loading.effects['target/update'],
    isFetchingTargets: loading.effects['target/fetch'],
    isFetchingDivisions: loading.effects['division/fetch'],
  };
})(Targets);

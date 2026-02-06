import React, { useState, useRef } from 'react';
import {
  Layout,
  Alert,
  Row,
  Col,
  Card,
  Button,
  Input,
  Space,
  Popconfirm,
  Tooltip,
} from 'antd';
import { Access, useAccess } from 'umi';
import { LevelModal } from './components/LevelModal';
import type { Dispatch, ConnectProps } from 'umi';
import type { ConnectState } from '@/models/connect';
import { connect } from 'umi';
import { IntlProvider, enUSIntl } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import type { ProColumns, ColumnsState } from '@ant-design/pro-table';
import { queryLevels } from '@/services/levels';
import { DeleteOutlined } from '@ant-design/icons';
import { identity, isEmpty, pickBy, values } from 'lodash';
import ProTableEditableField from '@/components/ProTableEditableField';
import './level.less';

type LevelProps = {
  dispatch: Dispatch;
  levels?: any[];
  loading?: boolean;
  isCreatingLevel: boolean;
  isUpdatingLevel: boolean;
} & ConnectProps;

interface ActionType {
  reload: (resetPageIndex?: boolean) => void;
  reloadAndRest: () => void;
  reset: () => void;
  clearSelected?: () => void;
  startEditable: (rowKey: Key) => boolean;
  cancelEditable: (rowKey: Key) => boolean;
}

const initialLevelObj = {
  key: '',
  id: '',
  levelName: '',
  shortName: '',
};
const Levels: React.FC<LevelProps> = (props) => {
  const { dispatch, isUpdatingLevel, isCreatingLevel } = props;

  const access = useAccess();
  const ref = useRef<ActionType>();
  const [currentLevel, setCurrentLevel] = useState(initialLevelObj);
  const [isNewLevelModalOpen, setIsNewLevelModalOpen] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState<string>('');
  const [columnsStateMap, setColumnsStateMap] = useState<Record<string, ColumnsState>>({
    description: {
      show: false,
    },
  });
  const isNew = !!(currentLevel && !currentLevel.key);
  const isCreatingOrUpdating = isUpdatingLevel || isCreatingLevel;

  let tableData: any = [];
  const request = async (params: any, sort: any, filter: any) => {
    const queryOptions = {
      params,
      sort,
      filter,
      type: 'levelList',
    };
    const query = pickBy(queryOptions, identity);
    const response = await queryLevels(query);
    const data = response.data.data;
    tableData = data?.result?.map(({ id, levelName, shortName }: any) => {
      const finalData = {
        key: id,
        id,
        levelName: levelName?.trim(),
        shortName: shortName?.trim(),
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
      total: data?.count,
    };
  };

  const onSearch = (keyword: any) => {
    setSearchKeyword(keyword);
    ref.current?.reset();
    ref.current?.reload();
  };
  const handleOnClickAddLevelButton = async () => {
    setIsNewLevelModalOpen(true);
  };

  const handleCancleModal = () => {
    setIsNewLevelModalOpen(false);
    setCurrentLevel(initialLevelObj);
  };
  const handleLevelModalSave = () => {
    setIsNewLevelModalOpen(false);
  };

  const handleUpdate = async (id: string, data: any, successCallBack: any) => {
    const updatedData = pickBy(
      {
        levelName: data?.levelName?.trim(),
        shortName: data?.shortName?.trim(),
      }, 
      identity
    )
    if(!isEmpty(data)) {
      dispatch({
        type: 'level/update',
        payload: { values: updatedData, id },
        onComplete: () => {
          setCurrentLevel(initialLevelObj);
          ref.current?.reload();
          successCallBack(true, updatedData);
        },
      });
    } else {
      successCallBack(true);
    }
  };

  const handleSaveOrUpdate = async (values: any) => {
    const formattedLevelData = {
      levelName: values?.levelName?.trim(),
      shortName: values?.shortName?.trim(),
    }
    if (isNew) {
      dispatch({
        type: 'level/create',
        payload: formattedLevelData,
        onComplete: () => {
          setIsNewLevelModalOpen(false);
          ref.current?.reset();
          ref.current?.reload();
        },
      });
    } else {
      const id = currentLevel.key;
      dispatch({
        type: 'level/update',
        payload: { values, id },
        onComplete: () => {
          setIsNewLevelModalOpen(false);
          setCurrentLevel(initialLevelObj);
          ref.current?.reset();
          ref.current?.reload();
        },
      });
    }
  };

  const handleDelete = async (record: any) => {
    const id = record.key;
    await dispatch({
      type: 'level/delete',
      payload: { id },
      onComplete: () => {
        ref.current?.reload();
      },
    });
  };

  const columns: ProColumns[] = [
    {
      title: 'Level Name',
      dataIndex: 'levelName',
      sorter: (a, b) => a.levelName.localeCompare(b.levelName),
      sortDirections: ['descend', 'ascend'],
      valueType: 'text',
      formItemProps: {
        rules: [
          {
            required: true,
            message: 'Level name is required',
          },
        ],
      },
      fieldProps: {
        placeholder: 'Level Name',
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
      title: 'Short Name',
      dataIndex: 'shortName',
      sorter: (a, b) => a.shortName.localeCompare(b.shortName),
      sortDirections: ['descend', 'ascend'],
      valueType: 'text',
      formItemProps: {
        rules: [
          {
            required: true,
            message: 'Short name is required',
          },
          {
            max: 4,
            message: 'Maximum character limit is 4',
          },
        ],
      },
      fieldProps: {
        placeholder: 'Short Name',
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
        <Space className="level-action-column">
          <Tooltip title="Delete" placement="topLeft">
            <Popconfirm
              placement="topRight"
              title="Are you sure you want to delete this level?"
              okText="Yes"
              cancelText="No"
              onConfirm={() => {
                handleDelete(record);
              }}>
              <DeleteOutlined className="level-delete-icon" />
            </Popconfirm>
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <Layout>
      <Access
        accessible={access.canViewDashboard}
        fallback={<Alert message="Access Denied" banner />}>
        <Row>
          <Col span={24}>
            <Card
              title="Levels"
              headStyle={{
                fontSize: "16pt"
              }}
              bordered={false}
              extra={
                <Button type="primary" onClick={handleOnClickAddLevelButton}>
                  Add Level
                </Button>
              }>
              <IntlProvider value={enUSIntl}>
                <ProTable<{}>
                  search={false}
                  columns={columns}
                  params={{ searchKeyword }}
                  request={request}
                  onRequestError={(err) => {
                    console.log('err', err);
                  }}
                  rowKey="key"
                  scroll={{ x: 'max-content' }}
                  actionRef={ref}
                  toolBarRender={(action) => [
                    <Input.Search
                      className="level-search-bar"
                      defaultValue={searchKeyword}
                      onSearch={onSearch}
                      onChange={async (e) => {
                        await new Promise((resolve) => setTimeout(resolve, 1000));
                        ref?.current?.reset();
                        setSearchKeyword(e?.target.value ? e?.target.value : '');
                      }}
                      placeholder={'Search Levels by Name or Short Name'}
                    />,
                  ]}
                  dateFormatter="string"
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
            </Card>
          </Col>
        </Row>
        <LevelModal
          visible={isNewLevelModalOpen}
          onCancel={handleCancleModal}
          onOk={handleLevelModalSave}
          handleSubmit={handleSaveOrUpdate}
          level={currentLevel}
          isCreatingOrUpdating={isCreatingOrUpdating}
        />
      </Access>
    </Layout>
  );
};
export default connect(({ level, loading }: ConnectState) => {
  return {
    levels: level.levels,
    loading: loading.models.level,
    isCreatingLevel: loading.effects['level/create'],
    isUpdatingLevel: loading.effects['level/update'],
  };
})(Levels);

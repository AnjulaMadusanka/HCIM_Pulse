import React, { useRef, useState } from 'react';
import {
  Layout,
  Alert,
  Row,
  Col,
  Card,
  Input,
  Button,
  Space,
  Popconfirm,
  Tooltip,
} from 'antd';
import { Access, useAccess } from 'umi';
import { DeleteOutlined } from '@ant-design/icons';
import { SkillModal } from './components/SkillModal';
import type { Dispatch, ConnectProps } from 'umi';
import { connect } from 'umi';
import type { ConnectState } from '@/models/connect';
import type { ProColumns, ColumnsState } from '@ant-design/pro-table';
import { querySkills } from '@/services/skill';
import { pickBy, identity, isEmpty, values } from 'lodash';
import ProTable from '@ant-design/pro-table';
import { IntlProvider, enUSIntl } from '@ant-design/pro-table';
import ProTableEditableField from '@/components/ProTableEditableField';
import "./skills.less";

type SkillProps = {
  dispatch: Dispatch;
  skills?: any[];
  loading?: boolean;
  isCreatingSkill: boolean;
  isUpdatingSkill: boolean;
} & ConnectProps;

interface ActionType {
  reload: (resetPageIndex?: boolean) => void;
  reloadAndRest: () => void;
  reset: () => void;
  clearSelected?: () => void;
  startEditable: (rowKey: Key) => boolean;
  cancelEditable: (rowKey: Key) => boolean;
}

const initialSkillObj = {
  key: '',
  id: '',
  skillName: '',
};

const Skills: React.FC<SkillProps> = (props) => {
  const { dispatch, loading, isCreatingSkill, isUpdatingSkill } = props;

  const access = useAccess();
  const ref = useRef<ActionType>();
  const [currentSkill, setCurrentSkill] = useState(initialSkillObj);
  const [searchKeyword, setSearchKeyword] = useState<string>('');
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [columnsStateMap, setColumnsStateMap] = useState<Record<string, ColumnsState>>({
    description: {
      show: false,
    },
  });
  const isCreatingOrUpdating = isCreatingSkill || isUpdatingSkill;

  let tableData = [];
  const request = async (params: any, sort: any, filter: any) => {
    const queryOptions = {
      params,
      sort,
      filter,
      type: 'skillList',
    };
    const query = pickBy(queryOptions, identity);
    const response = await querySkills(query);
    const data = response.data.data;
    tableData = data?.result?.map(({ id, skillName }: any) => {
      const finalData = {
        key: id,
        id,
        skillName: skillName?.trim(),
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

  const handleOnClickAddLSkillButton = async () => {
    setIsNewModalOpen(true);
  };

  const handleCancelModal = () => {
    setIsNewModalOpen(false);
    setCurrentSkill(initialSkillObj);
  };

  const handleSkillModalSave = () => {
    setIsNewModalOpen(true);
  };

  const handleUpdate = async (id: string, data: any, successCallBack: any) => {
    const formattedSkillData =  pickBy({
      skillName: data?.skillName?.trim(),
    });
    if(!isEmpty(data)) {
      dispatch({
        type: 'skill/update',
        payload: { id, values: formattedSkillData },
        onComplete: () => {
          ref.current?.reload();
          successCallBack(true, formattedSkillData);
        },
      });
    } else {
      successCallBack(true);
    }
  };

  const handelSaveOrUpdate = async (skillData: any) => {
    const formattedSkillData =  pickBy({
      skillName: skillData?.skillName?.trim(),
    });
    dispatch({
      type: 'skill/create',
      payload: formattedSkillData,
      onComplete: () => {
        setIsNewModalOpen(false);
        ref.current?.reset();
        ref.current?.reload();
      },
    });
  };

  const handleDelete = async (records: any) => {
    const id = records.key;
    await dispatch({
      type: 'skill/delete',
      payload: { id },
      onComplete: () => {
        ref.current?.reload();
      },
    });
  };

  const columns: ProColumns[] = [
    {
      title: 'Skill Name',
      dataIndex: 'skillName',
      sorter: (a, b) => a.skillName.localeCompare(b.skillName),
      sortDirections: ['descend', 'ascend'],
      valueType: 'text',
      formItemProps: {
        rules: [
          {
            required: true,
            message: 'Skill name is required',
          },
        ],
      },
      fieldProps: {
        placeholder: "Skill Name"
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
        <Space className="skill-action-column">
          <Tooltip title="Delete" placement='topLeft'>
            <Popconfirm
              placement="topRight"
              title="Are you sure you want to delete this skill?"
              okText="Yes"
              cancelText="No"
              onConfirm={() => {
                handleDelete(record);
              }}>
              <DeleteOutlined className='skill-delete-icon'/>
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
              title={'Skills'}
              headStyle={{
                fontSize: "16pt"
              }}
              bordered={false}
              extra={
                <Button type="primary" onClick={handleOnClickAddLSkillButton}>
                  Add Skill
                </Button>
              }>
              <IntlProvider value={enUSIntl}>
                <ProTable<{}>
                  search={false}
                  columns={columns}
                  params={{ searchKeyword }}
                  request={request}
                  onRequestError={(err) => {
                    console.log('Error:', err);
                  }}
                  rowKey="key"
                  scroll={{ x: "max-content" }}
                  actionRef={ref}
                  toolBarRender={(action) => [
                    <Input.Search
                      className='skill-search-bar'
                      defaultValue={searchKeyword}
                      onSearch={onSearch}
                      placeholder="Search Skills by Name"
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
        <SkillModal
          visible={isNewModalOpen}
          onCancel={handleCancelModal}
          onOk={handleSkillModalSave}
          handleSubmit={handelSaveOrUpdate}
          skill={currentSkill}
          isCreatingOrUpdating={isCreatingOrUpdating}
        />
      </Access>
    </Layout>
  );
};
export default connect(({ skill, loading }: ConnectState) => {
  return {
    skills: skill.skills,
    loading: loading.models.skill,
  };
})(Skills);

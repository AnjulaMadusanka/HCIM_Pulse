import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  Alert,
  Button,
  Card,
  Col,
  Layout,
  Input,
  Row,
  Select,
  Tag,
  Typography,
} from 'antd';
import { Access, useAccess } from 'umi';
import type { Dispatch, ConnectProps } from 'umi';
import { connect } from 'umi';
import type { ConnectState } from '@/models/connect';
import { IntlProvider } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import type { ProColumns, ColumnsState } from '@ant-design/pro-table';
import { pickBy, identity, isEmpty } from 'lodash';
import { queryResource } from '@/services/resource';
import enUSIntl from 'antd/lib/locale/en_US';
import ProTableEditableField from '@/components/ProTableEditableField';
import SkeletonTable from '@/components/Skeleton/Table';
import "./tag_resources.less"

type TagResourceProps = {
  dispatch: Dispatch;
  skills?: any[];
  isTagging: boolean;
} & ConnectProps;

interface ActionType {
  reload: (resetPageIndex?: boolean) => void;
  reloadAndRest: () => void;
  reset: () => void;
  clearSelected?: () => void;
  startEditable: (rowKey: Key) => boolean;
  cancelEditable: (rowKey: Key) => boolean;
}

const TagResources: React.FC<TagResourceProps> = (props) => {
  const { dispatch, skills } = props;
  const access = useAccess();
  const { Title, Text } = Typography;
  const ref = useRef<ActionType>();
  const [searchKeyword, setSearcKeyword] = useState<string>('');
  const [columnsStateMap, setColumnsStateMap] = useState<Record<string, ColumnsState>>({
    description: {
      show: false,
    },
  });
  // const [selectedResource, setSelectedResource] = useState<any>([]);
  const [selectedSkills, setSelectedSkills] = useState<Array<string>>([]);
  const [selectedResource, setSelectedResource] = useState<any>([]);
  const [isSelectAll, setIsSelectAll] = useState<boolean>(false);
  const [selectedOptionValue, setSelectedOPtionValue] = useState<Array<string>>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const applyTags = () => {
    let payload = {};
    setIsRefreshing(true);
    if (isSelectAll) {
      payload = [
        {
          resourceId: 'all',
          skillIds: selectedSkills,
        },
      ];
    } else {
      payload = selectedResource.map((resource: any) => {
        return {
          resourceId: resource.key,
          skillIds: selectedSkills,
        };
      });
    }
    dispatch({
      type: 'resource/tagResources',
      payload: payload,
      onComplete: () => {
        setIsSelectAll(false);
        ref.current?.reload();
        setSelectedOPtionValue([]);
        setIsRefreshing(false);
      },
    });
  };

  const fetchSkillList = useCallback(() => {
    dispatch({
      type: 'skill/fetchSkillList',
      payload: {},
    });
  }, [dispatch]);
  useEffect(() => {
    fetchSkillList();
  }, [fetchSkillList]);

  const skillOptions = skills?.map((skill: any) => {
    return {
      value: skill.id,
      label: skill.skillName,
    };
  });

  const onSearch = (keyword: any) => {
    setSearcKeyword(keyword);
    ref.current?.reset();
  };

  const getSkillList = (values: string[]) => {
    const skillList = skills?.filter((element) => values.includes(element.id));
    return skillList?.map((element: any) => <Tag>{element.skillName}</Tag>);
  };
  const handleUpdate = async (key: any, values: any, successCallBack: any) => {
    if(!isEmpty(values)) {
      const params = {
        payload: {
          skillIds: values.skillIds,
          id: key,
        },
        type: 'resource/update',
        onComplete: () => {
          ref.current?.reload();
          successCallBack(true);
        },
      };
      await dispatch(params);
    } else {
      successCallBack(true);
    }
    
  };

  let tableData = [];
  const request = async (params: any, sort: any, filter: any) => {
    const queryOptions = {
      params,
      sort,
      filter,
      type: 'resourceList',
    };
    const query = pickBy(queryOptions, identity);
    const response = await queryResource(query);
    const data = response.data.data;

    tableData = data?.result?.map(({ id, resourceName, skills }: any) => {
      const skillIds = skills
        ? JSON.parse(skills)?.map((skill: any) => skill.skillId)
        : [];

      const finalData = {
        key: id,
        id,
        resourceName: resourceName,
        skillIds: [...new Set(skillIds)],
      };
      return {
        ...finalData,
      };
    });
    return {
      data: tableData,
      success: true,
      total: data?.total,
    };
  };

  const columns: ProColumns[] = [
    {
      title: 'Resource Name',
      valueType: 'text',
      key: 'key',
      dataIndex: 'resourceName',
      render: (text) => <Text>{text}</Text>,
      sorter: (a, b) => a.resourceName.localeCompare(b.resourceName),
      sortDirections: ['descend', 'ascend'],
      fieldProps: {
        placeholder: "Resource Name"
      },
    },
    {
      title: 'Skills',
      dataIndex: 'skillIds',
      valueType: 'select',
      sortDirections: ['descend', 'ascend'],
      fieldProps: { mode: 'multiple' , placeholder: "Skills"},
      render: (text, entity, _, action, schema) => (
        <ProTableEditableField
          text={text}
          entity={entity}
          action={action}
          schema={schema}
          render={(values: string[]) => getSkillList(values)}
          getOptions={async () =>
            skills?.map((skill) => ({ label: skill.skillName, value: skill.id }))
          }
          onSave={handleUpdate}
        />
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
              title={
                <div className='tag-resource-header'>
                  Select tags
                  <div
                    className='select-container'>
                    <Select
                      value={selectedOptionValue}
                      showArrow
                      showSearch={false}
                      mode="multiple"
                      className='tag-resourece-selector'
                      options={skillOptions}
                      onChange={(values) => {
                        setSelectedSkills(values);
                        setSelectedOPtionValue(values);
                      }}
                      placeholder="Skills"
                    />
                    <Button
                    type='primary'
                      className='apply-tag-btn'
                      onClick={() => {
                        applyTags();
                      }}>
                      Apply Tags
                    </Button>
                  </div>
                </div>
              }>
              <IntlProvider value={enUSIntl}>
                {!isRefreshing ? (
                  <ProTable<{}>
                    search={false}
                    columns={columns}
                    tableAlertRender={false}
                    actionRef={ref}
                    rowKey="key"
                    rowSelection={{
                      type: 'checkbox',
                      onChange: (_, selectedRows) => {
                        setSelectedResource(selectedRows);
                      },
                      onSelectAll: setIsSelectAll,
                    }}
                    params={{ searchKeyword }}
                    request={request}
                    onRequestError={(err) => {
                      console.log('Error:', err);
                    }}
                    scroll={{ x: "max-content" }}
                    toolBarRender={(action) => [
                      <Input.Search
                        className='tag-resource-search-bar'
                        defaultValue={searchKeyword}
                        onSearch={onSearch}
                        placeholder={'Search Resources by Resource Name or Skills'}
                        onChange={async (e) => {  
                          await new Promise(resolve => setTimeout(resolve, 1000));
                          ref?.current?.reset(); 
                          setSearcKeyword(e?.target.value ? e?.target.value : "")
                        }}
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
                ) : <SkeletonTable active loading/>}
              </IntlProvider>
            </Card>
          </Col>
        </Row>
      </Access>
    </Layout>
  );
};

export default connect(({ skill, loading }: ConnectState) => {
  return {
    skills: skill.skillList,
    isTagging: loading.effects['resource/tagResources'],
  };
})(TagResources);

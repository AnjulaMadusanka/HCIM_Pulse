import React, { useState, useRef } from 'react';
import {
  Card,
  Row,
  Col,
  Space,
  Typography,
  Input,
  Alert,
  Form,
  Popconfirm,
  Tooltip,
} from 'antd';
import { connect } from 'umi';
import { DeleteOutlined } from '@ant-design/icons';
import { IntlProvider, enUSIntl } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import ProForm, { ProFormText, ProFormDateRangePicker } from '@ant-design/pro-form';
import type { ColumnsState } from '@ant-design/pro-table';
import { Access } from 'umi';

import type { ProColumns } from '@ant-design/pro-table';
import type { ConnectState } from '@/models/connect';
import type { Dispatch, ConnectProps } from 'umi';
import { identity, isEmpty, pickBy } from 'lodash';
import { query as queryHolidays } from '@/services/holiday';
import moment from 'moment';
import ProTableEditableField from '@/components/ProTableEditableField';
import { convertTimeUnixToCompanyTimezone } from '@/utils/utils';

type UserListProps = {
  dispatch: Dispatch;
  loading?: boolean;
  holidays?: any[];
  isCreatingHoliday: boolean;
  isUpdatingHoliday: boolean;
} & ConnectProps;

type Holiday = {
  key: string;
  name: string;
  startDate: string;
  endDate: string;
  description: string;
};

interface ActionType {
  reload: (resetPageIndex?: boolean) => void;
  reloadAndRest: () => void;
  reset: () => void;
  clearSelected?: () => void;
  startEditable: (rowKey: Key) => boolean;
  cancelEditable: (rowKey: Key) => boolean;
}

const initHolidayObject = {
  id: '',
  name: '',
  startDate: '',
  endDate: '',
  description: '',
};

const Holidays: React.FC<UserListProps> = (props) => {
  const { dispatch } = props;
  const [currentHoliday, setCurrentHoliday] = useState(initHolidayObject);
  const [keywords, setKeywords] = useState('');
  const isNew = !!(currentHoliday && !currentHoliday.id);
  const ref = useRef<ActionType>();
  const [form] = Form.useForm();
  const [columnsStateMap, setColumnsStateMap] = useState<Record<string, ColumnsState>>({
    description: {
      show: true,
    },
  });

  const handleDelete = async (id: React.Key) => {
    await dispatch({
      type: 'holiday/delete',
      payload: { id },
      onComplete: () => {
        ref.current?.reload();
      },
    });
  };

  const handleUpdate = async (id: string, data: any, successCallBack: any) => {
    if(!isEmpty(data)) {
      const updateData = {
        id,
        title: data.title?.trim(),
        startDate: data.startDate ? moment(data.startDate).startOf('day').unix() : null,
        endDate: data.endDate ? moment(data.endDate).endOf('day').unix() : null,
        description: data.description?.trim(),
      };
      const callBackData = {
        title: data.title?.trim(),
        description: data.description?.trim(),
      }
      dispatch({
        type: 'holiday/update',
        payload: { ...updateData, id },
        onComplete: () => {
          ref.current?.reload();
          setCurrentHoliday(initHolidayObject);
          successCallBack(true, pickBy(callBackData, identity));
        },
      });
    } else {
      successCallBack(true)
    }
  };

  const handleSaveOrUpdate = async (values: any) => {
    const saveData = {
      ...values,
      title: values?.title?.trim(),
      description: values?.description?.trim(),
      startDate: moment(values?.range[0]).startOf('day').unix(),
      endDate: moment(values?.range[1]).endOf('day').unix(),
    };
    if (isNew) {
      dispatch({
        type: 'holiday/create',
        payload: saveData,
        onComplete: () => {
          ref.current?.reloadAndRest();
          setCurrentHoliday(initHolidayObject);
        },
      });
    } else {
      dispatch({
        type: 'holiday/update',
        payload: { ...saveData, id: currentHoliday.id },
        onComplete: () => {
          ref.current?.reloadAndRest();
          setCurrentHoliday(initHolidayObject);
        },
      });
    }
  };

  const columns: ProColumns[] = [
    {
      title: 'Holiday Name',
      dataIndex: 'title',
      sorter: (a, b) => a.title.localeCompare(b.title),
      sortDirections: ['descend', 'ascend'],
      valueType: 'text',
      formItemProps: {
        rules: [
          {
            required: true,
            message: 'Title is required',
          },
        ],
      },
      fieldProps: {
        placeholder: 'Holiday Name',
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
      title: 'Start Date',
      dataIndex: 'startDate',
      sorter: (a, b) => a.startDate.localeCompare(b.startDate),
      valueType: 'date',
      formItemProps: {
        rules: [
          {
            required: true,
            message: 'Start date is required',
          },
        ],
      },
      fieldProps: {
        placeholder: 'Start Date',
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
      title: 'End Date',
      dataIndex: 'endDate',
      sorter: (a, b) => a.endDate.localeCompare(b.endDate),
      valueType: 'date',
      formItemProps: {
        rules: [
          {
            required: true,
            message: 'End date is required',
          },
        ],
      },
      fieldProps: {
        placeholder: 'End Date',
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
      sorter: (a, b) => a.description.localeCompare(b.description),
      sortDirections: ['descend', 'ascend'],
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
        placeholder: 'Description',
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
          <Tooltip title="Delete" placement="topLeft">
            <Popconfirm
              placement="topRight"
              title="Are you sure you want to delete this holiday?"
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

  let tableData = [];
  const requst = async (params: any, sort: any, filter: any) => {
    const queryOptions = {
      params, // pagesize ,currentpage, keywords
      sort,
      filter,
      type: 'list',
    };
    const query = pickBy(queryOptions, identity);
    const res = await queryHolidays(query);

    const data = res?.data?.data;
    tableData = data?.list?.map(({ id, title, description, startDate, endDate }: any) => {
      const finalData = {
        id,
        key: id,
        title: title?.trim(),
        description: description?.trim(),
        startDate: convertTimeUnixToCompanyTimezone(startDate, 'MM/DD/YYYY'),
        endDate: convertTimeUnixToCompanyTimezone(endDate, 'MM/DD/YYYY'),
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
  return (
    <>
      <Access accessible={true} fallback={<Alert message="Access Denied" banner />}>
        <Row>
          <Col span={24}>
            <Card
              title="Define Holidays"
              headStyle={{
                fontSize: '16pt',
              }}>
              <ProForm
                initialValues={{}}
                form={form}
                submitter={{
                  render: (_, dom) => dom.pop(),
                  searchConfig: {
                    resetText: 'Reset',
                    submitText: 'Add',
                  },
                  submitButtonProps: {
                    disabled: false,
                    size: 'middle',
                  },
                  resetButtonProps: {
                    style: {
                      // Hide the reset button
                      display: 'none',
                    },
                  },
                }}
                onFinish={(values) => {
                  handleSaveOrUpdate(values);
                  form.resetFields();
                  return Promise.resolve();
                }}>
                <Row gutter={[18, 18]}>
                  <Col span={8}>
                    <ProForm.Group>
                      <ProFormText
                        disabled={false}
                        name="title"
                        initialValue={''}
                        width="xl"
                        placeholder={'Title'}
                        rules={[
                          {
                            required: true,
                            message: 'Title is mandatory',
                            whitespace: true,
                          },
                          {
                            max: 200,
                            message: 'Title must be up to 200 characters',
                          },
                        ]}
                      />
                    </ProForm.Group>
                  </Col>
                  <Col span={8}>
                    <ProForm.Group>
                      <ProFormDateRangePicker
                        width="xl"
                        placeholder={['Start Date', 'End Date']}
                        name="range"
                        rules={[
                          {
                            required: true,
                            message: 'Start Date & End Date are mandatory',
                          },
                        ]}
                      />
                    </ProForm.Group>
                  </Col>
                  <Col span={8}>
                    <ProForm.Group>
                      <ProFormText
                        disabled={false}
                        name="description"
                        initialValue={''}
                        width="xl"
                        placeholder={'Description'}
                        rules={[
                          {
                            required: true,
                            message: 'Description is mandatory',
                            whitespace: true,
                          },
                          {
                            max: 200,
                            message: 'Description must be up to 200 characters',
                          },
                        ]}
                      />
                    </ProForm.Group>
                  </Col>
                </Row>
              </ProForm>
            </Card>
          </Col>
          <Col span={24}>
            <Card bordered={false}>
              <IntlProvider value={enUSIntl}>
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
                        width: 300,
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
                      placeholder={'Search Holiday by Name'}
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
            </Card>
          </Col>
        </Row>
      </Access>
    </>
  );
};

export default connect(({ holiday, loading }: ConnectState) => {
  return {
    holidays: holiday.holidays,
    loading: loading.models.holiday,
    isCreatingHoliday: loading.effects['holiday/create'],
    isUpdatingHoliday: loading.effects['holiday/update'],
  };
})(Holidays);

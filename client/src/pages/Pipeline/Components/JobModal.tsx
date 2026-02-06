import React, { useEffect } from 'react';
import { Form, Typography, Row, Col, Spin } from 'antd';
import ProForm, {
  ModalForm,
  ProFormSelect,
  ProFormMoney,
  ProFormDatePicker,
  ProFormDateRangePicker,
  ProFormText,
  ProFormTextArea,
} from '@ant-design/pro-form';
import { useState } from 'react';
import type { Dispatch } from 'umi';
import moment from 'moment';
import { queryResource } from '@/services/resource';
import { isEmpty, isEqual, isObject, isUndefined, orderBy, sum } from 'lodash';
import { convertTimeUnixToCompanyTimezone } from '@/utils/utils';
import { REMOTE_WORKING } from '@/constants/index';
import '../pipeline.less';

interface IJobModalProps {
  loading?: boolean;
  isCurrentResource?: boolean;
  visible: boolean;
  onOk: () => void;
  onCancel: () => void;
  job: any;
  handleSubmit: (saveData: any, callBack: (isSuccess: boolean) => void) => void;
  dispatch: Dispatch;
  isCreatingOrUpdating: boolean;
  clients: any[];
  resources: any[];
  skills: any[];
  statusList: any[];
  users: any[];
  createNewClient: (clientName: string) => void;
}

const { Text } = Typography;

const JobModal: React.FC<IJobModalProps> = (props) => {
  const {
    visible,
    onOk,
    onCancel,
    job,
    isCurrentResource,
    handleSubmit,
    isCreatingOrUpdating,
    skills,
    statusList,
    users,
    resources,
    clients,
    createNewClient,
  } = props;
  const [form] = Form.useForm();
  const [isAllowedAccess, setIsAllowAccess] = useState(true);
  const [jobRange, setJobRange] = useState([]);
  const [resourceList, setResourceList] = useState<any>([]);
  const numberRegEx = new RegExp(/^\d+(\.\d{1,2})?$/);
  const [loading, setLoading] = useState<boolean>(false);
  const [clientName, setClientName] = useState<string>('');

  const processData = (resources: any, skillIds: string[]) => {
    //filter skilled resources
    let filteredResourcesList: any[] = [];
    if (!isEmpty(skillIds)) {
      resources?.map((resource: any) => {
        if (isEqual(skillIds.sort(), resource?.skillIdList.sort())) {
          filteredResourcesList.push(resource);
        }
      });
    } else {
      filteredResourcesList = resources;
    }

    const processResource = filteredResourcesList.map((resource: any) => {
      const leaveCount: any[] = [];
      resource?.onLeave?.map((leave: any) => {
        leaveCount.push(leave?.totalDays);
      });
      return {
        ...resource,
        leaveCount: sum(leaveCount),
      };
    });

    const resourceOptionList = processResource.map((resource: any) => {
      return {
        value: resource.id,
        label:
          resource?.leaveCount === 0 ? (
            <Text style={{ color: 'black' }}>{resource.resourceName}</Text>
          ) : (
            <Text style={{ color: '#8C26A0', fontWeight: 700 }}>
              {resource.resourceName}-({resource?.leaveCount})
            </Text>
          ),
      };
    });
    setResourceList(resourceOptionList);
  };

  const fetchResourceList = async (_: any = {}, allValues: any = {}) => {
    try {
      const startDate = allValues?.range?.[0]
        ? moment(allValues?.range?.[0]).startOf('days').unix()
        : null;
      const endDate = allValues?.range?.[1]
        ? moment(allValues?.range?.[1]).endOf('days').unix()
        : null;
      const clientId = allValues?.clientId || null;
      const payload = {
        filter: {
          skillIds: allValues?.skillIds,
          jobAvailability: { startDate, endDate, clientId },
          type: 'resourcesLeaveCount',
        },
      };
      const res = await queryResource(payload);
      const data = res?.data?.data;
      processData(data, allValues?.skillIds ? allValues?.skillIds : []);
    } catch (errorInfo) {
      console.error('Failed:', errorInfo);
    }
  };

  useEffect(() => {
    fetchResourceList();
  }, []);

  const getResourceById = (id: string) => {
    const initialValue: any = resources?.find((resource: any) => {
      if (resource.id === id) {
        return resource;
      }
    });

    return {
      value: initialValue?.id,
      label: initialValue?.name,
    };
  };
  const clientOptionsList = clients?.map((client: any) => {
    return {
      value: client?.id,
      label: client?.clientName,
    };
  });
  useEffect(() => {
    let orderedSkillsList = orderBy(
      job?.currentJob
        ? job?.currentJob?.skills?.map((skill: any) => {
            return {
              id: skill?.id,
              name: skill?.name,
            };
          })
        : [],
      ['name'],
      ['asc']
    );

    form?.setFieldsValue({
      skillIds: job?.currentJob && orderedSkillsList?.map((skill: any) => skill?.id),
      clientId:
        job?.currentJob && job?.currentJob?.client ? job?.currentJob?.client?.id : null,
      accountManagerId:
        job?.currentJob && job?.currentJob?.accountManager
          ? job?.currentJob?.accountManager?.id
          : null,
      rate: job?.currentJob && job?.currentJob?.rate ? job?.currentJob?.rate : null,
      range:
        job?.currentJob && job?.currentJob?.startDate
          ? [
              convertTimeUnixToCompanyTimezone(job?.currentJob?.startDate, 'MM/DD/YYYY'),
              convertTimeUnixToCompanyTimezone(job?.currentJob?.endDate, 'MM/DD/YYYY'),
            ]
          : null,
      expectedEndDate:
        job?.currentJob && job?.currentJob?.expectedEndDate
          ? convertTimeUnixToCompanyTimezone(
              job?.currentJob?.expectedEndDate,
              'MM/DD/YYYY'
            )
          : null,
      interviewDate:
        job?.currentJob && job?.currentJob?.interviewDate
          ? convertTimeUnixToCompanyTimezone(job?.currentJob?.interviewDate, 'MM/DD/YYYY')
          : null,
      returnPercentage:
        job?.currentJob && !isUndefined(job?.currentJob?.returnPercentage)
          ? job?.currentJob?.returnPercentage
          : null,
      statusId:
        job?.currentJob && job?.currentJob?.statusId ? job?.currentJob?.statusId : null,
      clientContact:
        job?.currentJob && job?.currentJob?.clientContact
          ? job?.currentJob?.clientContact
          : null,
      comments:
        job?.currentJob && job?.currentJob?.comments ? job?.currentJob?.comments : null,
      grossProfit:
        job?.currentJob && job?.currentJob?.grossProfit
          ? job?.currentJob?.grossProfit
          : null,
      jobLocation:
        job?.currentJob && job?.currentJob?.jobLocation
          ? job?.currentJob?.jobLocation
          : null,
      remoteWorking:
        job?.currentJob && job?.currentJob?.remoteWorking
          ? job?.currentJob?.remoteWorking
          : null,
      monthlyAllocation: job.currentJob?.monthlyAllocation,
    });
  }, [form, job, visible]);
  const handeleCreateNewClient = (clientName: string) => {
    createNewClient(clientName);
  };

  return (
    <ModalForm
      title={job?.currentJob && job?.currentJob.id ? 'Edit Job' : 'Create New Job'}
      visible={visible}
      width={600}
      modalProps={{
        centered: true,
        destroyOnClose: true,
        onOk: () => {
          onOk();
        },
        onCancel: () => {
          form.resetFields();
          onCancel();
          setIsAllowAccess(false);
        },
        okText: job && job.id ? 'Update' : 'Save',
        okButtonProps: {
          loading: isCreatingOrUpdating,
          disabled: !isAllowedAccess,
          size: 'middle',
        },
      }}
      // initialValues={{}}
      form={form}
      onFinish={async (values) => {
        setLoading(true);
        const returnValues = {
          ...values,
          resourceId: isObject(values?.resourceId)
            ? values?.resourceId?.value
            : values?.resourceId,
          jobId: job?.currentJob ? job?.currentJob?.id : undefined,
        };
        handleSubmit(returnValues, (isSuccess) => {
          setLoading(false);
          if (isSuccess) {
            form.resetFields();
            setIsAllowAccess(false);
            return Promise.resolve();
          } else {
            setIsAllowAccess(false);
            return Promise.reject();
          }
        });
      }}
      onValuesChange={(changedValues: any, values: any) => {
        if (!(job && job?.currentJob)) {
          fetchResourceList(changedValues, values);
        }
      }}>
      <div className="pipeline-form-container">
        {loading && <Spin size="large" className="pipeline-modal-loading-spin" />}
        <ProForm.Group>
          <ProFormSelect
            name="skillIds"
            label="Skills"
            width="xl"
            placeholder={'Skills'}
            fieldProps={{
              mode: 'multiple',
            }}
            options={skills?.map((element: any) => {
              return { value: element.id, label: element.skillName };
            })}
            rules={[
              {
                required: true,
                message: 'Skill is mandatory',
              },
            ]}
          />
        </ProForm.Group>
        <Row justify="space-between">
          <Col span={11}>
            <ProForm.Group>
              <ProFormSelect
                width="lg"
                showSearch={true}
                options={clientOptionsList}
                placeholder={'Client Name'}
                name="clientId"
                label="Client Name"
                rules={[
                  {
                    required: true,
                    message: 'Client is mandatory',
                  },
                ]}
                fieldProps={{
                  onSearch: (value: string) => {
                    if (!isEmpty(value)) {
                      setClientName(value);
                    }
                  },
                  notFoundContent: (
                    <div
                      className="not_found_content"
                      onClick={() => {
                        if (!isEmpty(clientName)) {
                          handeleCreateNewClient(clientName);
                        }
                      }}>
                      {clientName}
                    </div>
                  ),
                }}
              />
            </ProForm.Group>
          </Col>
          <Col span={11}>
            <ProForm.Group>
              <ProFormSelect
                width="lg"
                options={users
                  ?.filter((element: any) => element?.id)
                  .map((element: any) => {
                    return { value: element.id, label: element.name };
                  })}
                placeholder={'Account Manager'}
                name="accountManagerId"
                label="Account Manager"
                rules={[
                  {
                    required: true,
                    message: 'Account Manager is mandatory',
                  },
                ]}
                showSearch={true}
              />
            </ProForm.Group>
          </Col>
        </Row>
        <Row justify="space-between">
          <Col span={11}>
            <ProForm.Group>
              <ProFormMoney
                name="rate"
                label="Rate"
                width="lg"
                placeholder="Rate"
                min={0}
                rules={[
                  {
                    required: true,
                    message: 'Rate is mandatory',
                  },
                  {
                    pattern: numberRegEx,
                    message: 'Value cannot be accepted',
                  },
                ]}
              />
            </ProForm.Group>
          </Col>
          <Col span={11}>
            <ProForm.Group>
              <ProFormDateRangePicker
                width="lg"
                label="Start / End Date"
                placeholder={['Start Date', 'End Date']}
                name="range"
                rules={[
                  {
                    required: true,
                    message: 'Start Date & End Date are mandatory',
                  },
                ]}
                fieldProps={{
                  onChange: (value) => {
                    if (!isCurrentResource) {
                      form.setFieldsValue({ resourceId: undefined });
                    }
                    setJobRange(value);
                    form.setFields([
                      {
                        name: ['resourceId'],
                        errors: undefined,
                      },
                    ]);
                  },
                }}
              />
            </ProForm.Group>
          </Col>
        </Row>
        <Row justify="space-between">
          <Col span={11}>
            <ProForm.Group>
              <ProFormSelect
                name="resourceId"
                width="lg"
                disabled={
                  isCurrentResource ||
                  !jobRange?.length ||
                  isUndefined(form.getFieldValue('range'))
                }
                initialValue={
                  job?.resourceId ? getResourceById(job?.resourceId) : undefined
                }
                options={resourceList}
                placeholder={'Proposed Resource'}
                label="Proposed Resource"
                fieldProps={{
                  onClick: () => {
                    if (!job?.resourceId && isEmpty(form.getFieldValue('range'))) {
                      form.setFields([
                        {
                          name: ['resourceId'],
                          errors: ['Select a Start/End Date first'],
                        },
                      ]);
                    }
                  },
                }}
                rules={[
                  {
                    required: true,
                    message: 'Proposed resource is mandatory',
                  },
                ]}
              />
            </ProForm.Group>
          </Col>
          <Col span={11}>
            <ProForm.Group>
              <ProFormDatePicker
                width={'lg'}
                placeholder={'Expected End Date'}
                name={'expectedEndDate'}
                label="Expected End Date"
              />
            </ProForm.Group>
          </Col>
        </Row>
        <Row justify="space-between">
          <Col span={11}>
            <ProForm.Group>
              <ProFormDatePicker
                width="lg"
                placeholder="Interview Date"
                name="interviewDate"
                label="Interview Date"
              />
            </ProForm.Group>
          </Col>
          <Col span={11}>
            <ProForm.Group>
              <ProFormText
                name="returnPercentage"
                label="Return Percentage"
                width="lg"
                fieldProps={{
                  suffix: <>{'%'}</>,
                }}
                placeholder="Return Percentage"
                rules={[
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value) {
                        return Promise.resolve();
                      }

                      if (isNaN(value)) {
                        return Promise.reject(
                          new Error('Return percentage should be valid')
                        );
                      }

                      const parsedValue = parseFloat(value);
                      if (parsedValue < 0 || parsedValue > 100) {
                        return Promise.reject(
                          new Error('Return percentage should be between 0 and 100')
                        );
                      }
                      return Promise.resolve();
                    },
                  }),
                  {
                    pattern: numberRegEx,
                    message: 'Value cannot be accepted',
                  },
                ]}
              />
            </ProForm.Group>
          </Col>
        </Row>
        <Row justify="space-between">
          <Col span={11}>
            <ProForm.Group>
              <ProFormSelect
                name="statusId"
                label="Status"
                width="lg"
                placeholder={'Status'}
                debounceTime={300}
                showSearch
                options={statusList?.map((element: any) => {
                  return { value: element.id, label: element.name };
                })}
                rules={[
                  {
                    required: true,
                    message: 'Status is mandatory',
                  },
                ]}
              />
            </ProForm.Group>
          </Col>
          <Col span={11}>
            <ProForm.Group>
              <ProFormText
                name={'clientContact'}
                label="Client Contact"
                width={'lg'}
                placeholder="Client Contact"
                rules={[
                  {
                    max: 50,
                    message: 'Client Contact must be less than 50 characters',
                  },
                ]}
              />
            </ProForm.Group>
          </Col>
        </Row>
        <Row justify="space-between">
          <Col span={11}>
            <ProForm.Group>
              <ProFormText
                name="grossProfit"
                label="Gross Profit %"
                width="lg"
                placeholder="Gross Profit"
                rules={[
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value) {
                        return Promise.resolve();
                      }

                      if (isNaN(value)) {
                        return Promise.reject(new Error('Gross Profit should be valid'));
                      }
                      return Promise.resolve();
                    },
                  }),
                  {
                    pattern: numberRegEx,
                    message: 'Value cannot be accepted',
                  },
                ]}
              />
            </ProForm.Group>
          </Col>
          <Col span={11}>
            <ProForm.Group>
              <ProFormText
                name="jobLocation"
                label="Job Location"
                placeholder={'Job Location'}
                width="lg"
                rules={[
                  {
                    max: 50,
                    message: 'Job location must be less than 50 characters',
                  },
                ]}
              />
            </ProForm.Group>
          </Col>
        </Row>
        <Row justify="space-between">
          <Col span={11}>
            <ProForm.Group>
              <ProFormSelect
                name={'remoteWorking'}
                label="Remote Working"
                placeholder="Remote Working"
                width={'lg'}
                options={REMOTE_WORKING}
              />
            </ProForm.Group>
          </Col>
          <Col span={11}>
            <ProForm.Group>
              <ProFormText
                name="monthlyAllocation"
                label="Monthly Allocation(D)"
                width="lg"
                placeholder="Monthly Allocation"
                rules={[
                  {
                    validator(_, value) {
                      if (!value) {
                        return Promise.resolve();
                      }
                      const allocationValue = parseFloat(value);
                      if (isNaN(allocationValue)) {
                        return Promise.reject('Monthly Allocation should be valid');
                      }
                      if (0 > allocationValue || 31 < allocationValue) {
                        return Promise.reject('Value should be in between 0 and 31');
                      }
                      return Promise.resolve();
                    },
                  },
                ]}
              />
            </ProForm.Group>
          </Col>
        </Row>
        <ProForm.Group>
          <ProFormTextArea
            name={'comments'}
            label="Comments"
            width={'xl'}
            placeholder="Comments"
            rules={[
              {
                max: 100,
                message: 'Comment length must be less than 100 characters',
              },
            ]}
          />
        </ProForm.Group>
      </div>
    </ModalForm>
  );
};

export default JobModal;

import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Button,
  Space,
  Typography,
  Input,
  Tag,
  Alert,
  Popconfirm,
  Select,
  Tooltip,
  Modal,
} from 'antd';
import { connect, Job } from 'umi';
import {
  DeleteOutlined,
  ExportOutlined,
  EyeOutlined,
  CheckCircleFilled,
} from '@ant-design/icons';
import { IntlProvider, enUSIntl } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import type { ColumnsState } from '@ant-design/pro-table';
import JobModal from './Components/JobModal';
import { useAccess, Access } from 'umi';

import type { ProColumns } from '@ant-design/pro-table';
import type { ConnectState } from '@/models/connect';
import type { Dispatch, ConnectProps } from 'umi';
import {
  hasIn,
  identity,
  isEmpty,
  isNaN,
  isNull,
  isUndefined,
  pickBy,
  uniqBy,
} from 'lodash';
import { query as queryJobs } from '@/services/job';
import moment from 'moment-timezone';
import momentLocals from 'moment';
import ProTableEditableField from '@/components/ProTableEditableField';
import { JOB_TYPES, REMOTE_WORKING } from '../../constants';
import { AllResourceViewModal } from './Components/ResourceViewModal';
import {
  getTablePreference,
  updateTablePreference,
  convertTimeUnixToCompanyTimezone,
  updateTableConfig,
  getTableConfig,
} from '@/utils/utils';
import './pipeline.less';
import ResourceSummaryModal from '../ReturningAvailable/ResourceSummaryModal';
import SkeletonTable from '@/components/Skeleton/Table';
import ReportExportModal from '@/components/ReportExport';
import { exportReport } from '@/services/report';
import { getSession } from '@/session/auth';
momentLocals.locale('en');

type JobListProps = {
  dispatch: Dispatch;
  loading?: boolean;
  jobs?: Job[];
  clients: any[];
  resources: any[];
  skills: any[];
  statusList: any[];
  users: any[];
  isCreatingJob: boolean;
  isUpdatingJob: boolean;
  isFetchingUsers: boolean;
  isFetchingClients: boolean;
  isFetchingResources: boolean;
  isFetchingSkills: boolean;
  isFetchingStatus: boolean;
  currentResource: any;
  levels: any;
  divisions: any;
  employeeTypes: any;
  isFetchingCurrentResource: boolean;
} & ConnectProps;

interface ActionType {
  reload: (resetPageIndex?: boolean) => void;
  reloadAndRest: () => void;
  reset: () => void;
  clearSelected?: () => void;
  startEditable: (rowKey: Key) => boolean;
  cancelEditable: (rowKey: Key) => boolean;
}

let JobArray: Job[] = [];

const initJobObject: Job = {
  id: '',
  clientId: '',
  accountManagerId: '',
  rate: '',
  startDate: moment().unix(),
  endDate: moment().unix(),
  interviewDate: moment().unix(),
  resourceId: '',
  returnPercentage: 0,
  skills: [],
  statusId: '',
};

const JobList: React.FC<JobListProps> = (props) => {
  const {
    loading,
    isUpdatingJob,
    isCreatingJob,
    dispatch,
    clients,
    resources,
    skills,
    statusList,
    users,
    jobs,
    isFetchingUsers,
    isFetchingClients,
    isFetchingResources,
    isFetchingSkills,
    isFetchingStatus,
    currentResource,
    levels,
    divisions,
    employeeTypes,
    isFetchingCurrentResource,
  } = props;

  const [currentJob, setCurrentJob] = useState(initJobObject);
  const [isNewJobModalOpen, setIsNewJobModalOpen] = useState(false);
  const [keywords, setKeywords] = useState('');
  const access = useAccess();
  const isNew = !!(currentJob && !currentJob.id);
  const ref = useRef<ActionType>();
  const [columnsStateMap, setColumnsStateMap] = useState<Record<string, ColumnsState>>({
    description: {
      show: false,
    },
  });
  const [filterType, setFiltertType] = useState<any>('currentJobs');
  const [isSuccessUpdateJob, setIsSuccessUpdateJob] = useState<boolean>(false);
  const [isSuccessDeleteJob, setIsSuccessDeleteJob] = useState<boolean>(false);
  const [isOpenResourceModal, setIsOpenResourceModal] = useState<boolean>(false);
  const [isOpenSummaryModal, setIsOpenSummaryModal] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const isCreatingOrUpdating = isUpdatingJob || isCreatingJob;
  const isLoading =
    isFetchingUsers ||
    isFetchingClients ||
    isFetchingResources ||
    isFetchingSkills ||
    isFetchingStatus ||
    isCreatingJob ||
    isRefreshing;
  const { Text } = Typography;
  const numberRegEx = new RegExp(/^\d+(\.\d{1,2})?$/);
  const [pageSize, setPageSize] = useState<number>(10);
  const [sort, setSort] = useState<any>({});
  const [isExport, setIsExport] = useState<boolean>(false);
  const [queryFilter, setQueryFilter] = useState<any>({});
  const [success, setSuccess] = useState<boolean>(false);
  const { companyTimezone } = getSession();

  const TABLE_NAME = 'pipeline';

  const handleDelete = async (id: React.Key) => {
    await dispatch({
      type: 'job/delete',
      payload: { id },
      onComplete: (isSuccess: boolean) => {
        ref.current?.reload();
        if (isSuccess) {
          setIsSuccessDeleteJob(true);
          setIsSuccessDeleteJob(false);
        }
      },
    });
    setIsNewJobModalOpen(false);
  };

  const handleSaveOrUpdate = async (values: any, callBack: any) => {
    const saveData = {
      ...values,
      startDate: moment(values?.range[0]).startOf('day').unix(),
      endDate: moment(values?.range[1]).endOf('day').unix(),
      interviewDate: values?.interviewDate
        ? moment(values?.interviewDate).startOf('day').unix()
        : undefined,
      returnPercentage: !isUndefined(values?.returnPercentage)
        ? parseFloat(values?.returnPercentage)
        : 100,
      expectedEndDate: values?.expectedEndDate
        ? moment(values?.expectedEndDate).endOf('day').unix()
        : undefined,
      monthlyAllocation: values?.monthlyAllocation 
        ? values?.monthlyAllocation
        : 0
    };

    const jobData = {
      ...saveData,
      comments: saveData?.comments?.trim(),
      clientContact: saveData?.clientContact?.trim(),
      jobLocation: saveData?.jobLocation?.trim(),
    };
    if (isNew) {
      dispatch({
        type: 'job/create',
        payload: jobData,
        onComplete: (isSuccess: boolean) => {
          if (isSuccess) {
            ref.current?.reload();
            setCurrentJob(initJobObject);
            setIsNewJobModalOpen(false);
          }
          callBack(isSuccess);
        },
      });
    } else {
      dispatch({
        type: 'job/update',
        payload: { ...saveData, id: currentJob.id },
        onComplete: () => {
          ref.current?.reload();
          setCurrentJob(initJobObject);
          setIsNewJobModalOpen(false);
        },
      });
    }
  };

  const handleUpdate = async (key: any, values: any, successCallBack: any) => {
    if (!isEmpty(values)) {
      let returnPercentage: any;
      let payload: any = {};
      if (values?.startDate) {
        payload = {
          ...values,
          id: key,
          startDate: values?.startDate
            ? moment(values.startDate).startOf('day').unix()
            : null,
        };
      } else if (values?.endDate) {
        payload = {
          ...values,
          id: key,
          endDate: values?.endDate ? moment(values.endDate).endOf('day').unix() : null,
        };
      } else if (values?.interviewDate) {
        payload = {
          ...values,
          id: key,
          interviewDate: values?.interviewDate
            ? moment(values.interviewDate).startOf('day').unix()
            : null,
        };
      } else if (values?.expectedEndDate) {
        payload = {
          ...values,
          id: key,
          expectedEndDate: values?.expectedEndDate
            ? moment(values.expectedEndDate).startOf('day').unix()
            : null,
        };
      } else if (hasIn(values, 'returnPercentage')) {
        returnPercentage = values?.returnPercentage ? values?.returnPercentage : 100;
        payload = {
          id: key,
          returnPercentage,
        };
      } else if (!isUndefined(values?.grossProfit) && isEmpty(values?.grossProfit)) {
        payload = {
          id: key,
          grossProfit: null,
        };
      } else if (hasIn(values, 'jobLocation')) {
        let jobLocation = !isEmpty(values?.jobLocation) ? values?.jobLocation : null;
        payload = {
          id: key,
          jobLocation: jobLocation,
        };
      } else if (hasIn(values, 'remoteWorking')) {
        let remoteWorking = values?.remoteWorking ? values?.remoteWorking : null;
        payload = {
          id: key,
          remoteWorking: remoteWorking,
        };
      }  else if (hasIn(values, 'monthlyAllocation')) {
        let monthlyAllocation = values?.monthlyAllocation ? values?.monthlyAllocation : 0;
        payload = {
          id: key,
          monthlyAllocation: monthlyAllocation
        }
      }else {
        payload = {
          ...values,
          id: key,
        };
      }
      let jobData = pickBy(
        {
          comments: payload?.comments?.trim(),
          clientContact: payload?.clientContact?.trim(),
          jobLocation: payload?.jobLocation?.trim(),
          returnPercentage: payload?.returnPercentage,
        },
        identity
      );
      if (hasIn(payload, "monthlyAllocation")) {
        jobData = {
          monthlyAllocation: payload?.monthlyAllocation
        }
      }
      const params = {
        payload: {
          ...payload,
          ...jobData,
        },
        type: 'job/update',
        onComplete: (isSuccess: boolean) => {
          if (isSuccess) {
            successCallBack(true, jobData);
            ref.current?.reload();
            setIsSuccessUpdateJob(true);
            setIsSuccessUpdateJob(false);
          }
        },
      };
      await dispatch(params);
    } else {
      successCallBack(true);
    }
  };

  const fetchJobList = useCallback(() => {
    dispatch({
      type: 'job/fetch',
      payload: {},
    });
  }, [dispatch]);
  const fetchSkillList = useCallback(() => {
    dispatch({
      type: 'skill/fetchSkillList',
      payload: {},
    });
  }, [dispatch]);

  const fetchClinetList = useCallback(() => {
    dispatch({
      type: 'client/fetch',
      payload: {},
    });
  }, [dispatch]);

  const fetchUserList = useCallback(() => {
    dispatch({
      type: 'user/fetch',
      payload: {},
    });
  }, [dispatch]);

  const fetchResourceList = useCallback(() => {
    dispatch({
      type: 'resource/fetch',
      payload: {},
    });
  }, [dispatch]);

  const fetchstatusList = useCallback(() => {
    dispatch({
      type: 'status/fetch',
      payload: {},
    });
  }, [dispatch]);

  const fetchLevelList = useCallback(() => {
    dispatch({
      type: 'level/fetchLevelList',
      payload: {},
    });
  }, [dispatch]);

  const fetchDivisionList = useCallback(() => {
    dispatch({
      type: 'division/fetchAll',
      payload: {},
    });
  }, [dispatch]);

  const fetchTablePreference = () => {
    const preference = getTablePreference(TABLE_NAME, columnsStateMap);
    setColumnsStateMap(preference);
  };
  const fetchEmployeeTypes = useCallback(() => {
    dispatch({
      type: 'type/fetchAll',
      payload: {},
    });
  }, [dispatch]);

  const fetchTableConfiguration = () => {
    const configurations = getTableConfig(TABLE_NAME, {
      pageSize: 10,
      sort: {},
    });
    setPageSize(configurations?.pageSize);
    setSort(configurations?.sort);
  };
  const fetchLeaves = useCallback(async () => {
    await dispatch({
      type: 'leave/fetch',
      payload: {
        params: {
          from: moment().tz(companyTimezone).startOf('years').unix(),
          to: moment().tz(companyTimezone).endOf('years').unix(),
          currentDate: moment().unix(),
        },
      },
    });
  }, [dispatch]);

  useEffect(() => {
    fetchJobList();
    fetchSkillList();
    fetchClinetList();
    fetchResourceList();
    fetchstatusList();
    fetchUserList();
    fetchLevelList();
    fetchDivisionList();
    fetchTablePreference();
    fetchTableConfiguration();
    fetchEmployeeTypes();
  }, [
    fetchSkillList,
    fetchstatusList,
    fetchClinetList,
    fetchUserList,
    fetchLevelList,
    fetchDivisionList,
    fetchEmployeeTypes,
    fetchJobList,
  ]);

  const getJobStatus = (value: string) => {
    const currentStatus = statusList.find((element) => element.id === value);
    return (
      <>
        <Tag color={currentStatus?.colorCode} style={{ height: '20px', width: '20px' }} />
        <Text style={{ padding: '10px 0px 10px' }}>{currentStatus?.name}</Text>
      </>
    );
  };

  const getSkillList = (values: string[]) => {
    const skillList = skills?.filter((element) => values.includes(element.id));
    return skillList?.map((element: any) => <Tag>{element.skillName}</Tag>);
  };

  const onResourceUpdateComplete = () => {
    setIsRefreshing(true);
    setIsRefreshing(false);
  };
  const handleOpenSummaryModal = (records: any) => {
    const id = records?.id;
    if (id) {
      dispatch({
        type: 'resource/fetchById',
        id: id,
        payload: {},
      });
      setIsOpenSummaryModal(true);
    }
  };
  const clientNameEnumList: any = clients?.map((client: any) => {
    return { text: client?.clientName };
  });

  const accountManagerEnumList: any = users?.map((user: any) => {
    return { text: user?.name };
  });

  const jobRateEnumList: any = uniqBy(
    jobs?.map((job: any) => {
      return { text: `${job?.rate}` };
    }),
    'text'
  );

  const startDatesEnumList: any = uniqBy(
    jobs?.map((job: any) => {
      return {
        text: convertTimeUnixToCompanyTimezone(job?.startDate, 'YYYY-MM-DD'),
        value: job?.startDate,
      };
    }),
    'text'
  );

  const endDatesEnumList: any = uniqBy(
    jobs?.map((job: any) => {
      return {
        text: convertTimeUnixToCompanyTimezone(job?.endDate, 'YYYY-MM-DD'),
        value: job?.endDate,
      };
    }),
    'text'
  );

  const expectedEndDatesEnumList: any = uniqBy(
    jobs?.map((job: any) => {
      if (job?.expectedEndDate) {
        return {
          text: convertTimeUnixToCompanyTimezone(job?.expectedEndDate, 'YYYY-MM-DD'),
          value: job?.expectedEndDate,
        };
      } else {
        return;
      }
    }),
    'text'
  );

  const interviewDatesEnumList: any = uniqBy(
    jobs?.map((job: any) => {
      if (job?.interviewDate) {
        return {
          text: convertTimeUnixToCompanyTimezone(job?.interviewDate, 'YYYY-MM-DD'),
          value: job?.interviewDate,
        };
      } else {
        return;
      }
    }),
    'text'
  );
  const skillsEnumList: any = skills?.map((skill: any) => {
    return { text: skill?.skillName };
  });
  const proposedResourceEnumList: any = resources?.map((resource: any) => {
    return { text: resource?.name };
  });
  const returnValuesEnumList: any = uniqBy(
    jobs?.map((job: any) => {
      if (job?.returnPercentage) {
        return { text: job?.returnPercentage };
      } else {
        return;
      }
    }),
    'text'
  );

  const statusEnumList: any = statusList?.map((status: any) => {
    return { text: status?.name };
  });

  const grossProfitEnumList: any = uniqBy(
    jobs?.map((job: any) => {
      if (job?.grossProfit) {
        return { text: `${job?.grossProfit}` };
      } else {
        return;
      }
    }),
    'text'
  );

  const clientContactEnumList: any = uniqBy(
    jobs?.map((job: any) => {
      if (job?.clientContact) {
        return { text: job?.clientContact };
      } else {
        return;
      }
    }),
    'text'
  );

  const jobStatusEnumList: any = [
    { text: 'Current', value: 'currentJobs' },
    { text: 'Past', value: 'pastJobs' },
    { text: 'Future', value: 'futureJobs' },
  ];
  const jobLocationEnumList: any = uniqBy(
    jobs?.map((job: any) => {
      if (job?.jobLocation) {
        return { text: job?.jobLocation };
      } else {
        return;
      }
    }),
    'text'
  );
  const remoteWorkingEnumList: any = REMOTE_WORKING.map((element: any) => {
    return { text: element.label, value: element.value };
  });
  const jobMonthlyAllocationEnumList: any = uniqBy(
    jobs?.map((job: any) => {
      return { text: `${job?.monthlyAllocation}` };
    }),
    'text'
  );

  const handleCreateNewClient = async (name: string) => {
    const clientData = pickBy({
      clientName: name,
    });
    await dispatch({
      type: 'client/create',
      payload: clientData,
      onComplete: () => {
        fetchClinetList()
      },
    });
  };

  const columns: ProColumns[] = [
    {
      title: 'Client Name',
      dataIndex: 'clientId',
      valueType: 'select',
      defaultSortOrder: sort?.field === 'clientId' ? sort?.order : undefined,
      sortDirections: ['descend', 'ascend'],
      sorter: (a, b) => a.client?.name.localeCompare(b.client?.name),
      formItemProps: {
        rules: [
          {
            required: true,
            message: 'Client is required',
          },
        ],
      },
      fieldProps: {
        placeholder: 'Client Name',
      },
      render: (text, entity, _, action, schema) => (
        <ProTableEditableField
          text={text}
          entity={entity}
          action={action}
          schema={schema}
          getOptions={async () =>
            clients.map((client) => ({ label: client.clientName, value: client.id }))
          }
          onSave={handleUpdate}
        />
      ),
      filters: true,
      valueEnum: clientNameEnumList,
      filterSearch: true,
    },
    {
      title: 'Account Manager',
      dataIndex: 'accountManagerId',
      valueType: 'select',
      defaultSortOrder: sort?.field === 'accountManagerId' ? sort?.order : undefined,
      sortDirections: ['descend', 'ascend'],
      sorter: (a, b) => a.accountManager?.name.localeCompare(b.accountManager?.name),
      formItemProps: {
        rules: [
          {
            required: true,
            message: 'Account manager is required',
          },
        ],
      },
      fieldProps: {
        placeholder: 'Account Manager',
      },
      render: (text, entity, _, action, schema) => (
        <ProTableEditableField
          text={text}
          entity={entity}
          action={action}
          schema={schema}
          getOptions={async () =>
            users
              // .filter((user) => user?.role?.name === 'MANAGER')
              .map((user) => ({ label: user.name, value: user.id }))
          }
          onSave={handleUpdate}
        />
      ),
      filters: true,
      valueEnum: accountManagerEnumList,
      filterSearch: true,
    },
    {
      title: 'Job Status',
      dataIndex: 'jobStatus',
      valueType: 'text',
      defaultSortOrder: sort?.field === 'jobStatus' ? sort?.order : undefined,
      sortDirections: ['descend', 'ascend'],
      sorter: (a, b) => a?.jobStatus.localeCompare(b?.jobStatus),
      filters: filterType === 'allJobs' ? true : false,
      filterSearch: true,
      valueEnum: jobStatusEnumList,
    },
    {
      title: 'Rate',
      dataIndex: 'rate',
      valueType: 'money',
      defaultSortOrder: sort?.field === 'rate' ? sort?.order : undefined,
      sortDirections: ['descend', 'ascend'],
      sorter: (a, b) => a - b,
      formItemProps: {
        rules: [
          {
            required: true,
            message: 'Rate is required',
          },
          {
            pattern: numberRegEx,
            message: 'Value cannot be accepted',
          },
        ],
      },
      fieldProps: {
        placeholder: 'Rate',
        style: {
          minWidth: 150,
        },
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
      filters: true,
      filterSearch: true,
      valueEnum: jobRateEnumList,
    },
    {
      title: 'Start Date',
      dataIndex: 'startDate',
      valueType: 'date',
      defaultSortOrder: sort?.field === 'startDate' ? sort?.order : undefined,
      sortDirections: ['descend', 'ascend'],
      sorter: (a, b) => {
        let aTimestamp = a?.startDate ? moment(a?.startDate).unix() : 0;
        let bTimestamp = b?.startDate ? moment(b?.startDate).unix() : 0;
        return aTimestamp - bTimestamp > 0 ? 1 : -1;
      },
      formItemProps: {
        rules: [
          {
            required: true,
            message: 'Start date is required',
          },
        ],
      },
      fieldProps: {
        // disabledDate: (date: any) => {
        //   return date && date < moment().subtract(1, 'day');
        // },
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
      filters: true,
      filterSearch: true,
      valueEnum: startDatesEnumList,
    },
    {
      title: 'End Date',
      dataIndex: 'endDate',
      valueType: 'date',
      defaultSortOrder: sort?.field === 'endDate' ? sort?.order : undefined,
      sortDirections: ['descend', 'ascend'],
      sorter: (a, b) => {
        let aTimestamp = a?.endDate ? moment(a?.endDate).unix() : 0;
        let bTimestamp = b?.endDate ? moment(b?.endDate).unix() : 0;
        return aTimestamp - bTimestamp > 0 ? 1 : -1;
      },
      formItemProps: {
        rules: [
          {
            required: true,
            message: 'End date is required',
          },
        ],
      },
      fieldProps: {
        // disabledDate: (date: any) => {
        //   return date && date < moment().subtract(1, 'day');
        // },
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
      filters: true,
      filterSearch: true,
      valueEnum: endDatesEnumList,
    },
    {
      title:"Monthly Allocation (D)",
      dataIndex: "monthlyAllocation",
      valueType: "text",
      defaultSortOrder: sort?.field === "monthlyAllocation" ? sort?.order : undefined,
      sortDirections: ['descend', 'ascend'],
      sorter: (a,b) => a.monthlyAllocation - b.monthlyAllocation,
      fieldProps: {
        placeholder: "Monthly Allocation",
      },
      formItemProps: {
        rules: [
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
                return Promise.reject('Please enter a value in between 0-31');
              }
              return Promise.resolve();
            },
          },
        ]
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
      filters: true,
      filterSearch: true,
      valueEnum: jobMonthlyAllocationEnumList
    },
    {
      title: 'Expected End Date',
      dataIndex: 'expectedEndDate',
      valueType: 'date',
      defaultSortOrder: sort?.field === 'expectedEndDate' ? sort?.order : undefined,
      sortDirections: ['descend', 'ascend'],
      sorter: (a, b) => {
        let aTimestamp = a?.expectedEndDate ? moment(a?.expectedEndDate).unix() : 0;
        let bTimestamp = b?.expectedEndDate ? moment(b?.expectedEndDate).unix() : 0;
        return aTimestamp - bTimestamp > 0 ? 1 : -1;
      },
      fieldProps: {
        placeholder: 'Expected End Date',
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
      filters: true,
      filterSearch: true,
      valueEnum: expectedEndDatesEnumList,
    },
    {
      title: 'Contract Days Left',
      dataIndex: 'contractDaysLeft',
      valueType: 'text',
      defaultSortOrder: sort?.field === 'contractDaysLeft' ? sort?.order : undefined,
      sortDirections: ['descend', 'ascend'],
      sorter: (a, b) => a?.contractDaysLeft - b?.contractDaysLeft,
      fieldProps: {
        placeholder: 'Contract Days Left',
      },
    },
    {
      title: 'Comments',
      dataIndex: 'comments',
      valueType: 'textarea',
      defaultSortOrder: sort?.field === 'comments' ? sort?.order : undefined,
      sortDirections: ['descend', 'ascend'],
      sorter: (a, b) => {
        if (!isNull(a?.comments) && !isNull(b?.comments)) {
          return a?.comments.localeCompare(b?.comments);
        } else {
          return 1;
        }
      },
      formItemProps: {
        rules: [
          {
            max: 100,
            message: 'Comment length must be less than 100 characters',
          },
        ],
      },
      fieldProps: {
        placeholder: 'Comments',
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
      title: 'Client Contact',
      dataIndex: 'clientContact',
      valueType: 'text',
      defaultSortOrder: sort?.field === 'clientContact' ? sort?.order : undefined,
      sortDirections: ['descend', 'ascend'],
      sorter: (a, b) => {
        if (!isNull(a?.clientContact) && !isNull(b?.clientContact)) {
          return a?.clientContact.localeCompare(b?.clientContact);
        } else {
          return true;
        }
      },
      formItemProps: {
        rules: [
          {
            max: 50,
            message: 'Client Contact must be less than 50 characters',
          },
        ],
      },
      fieldProps: {
        placeholder: 'Client Contact',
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
      filters: true,
      filterSearch: true,
      valueEnum: clientContactEnumList,
    },
    {
      title: 'Interview Date',
      dataIndex: 'interviewDate',
      valueType: 'date',
      defaultSortOrder: sort?.field === 'interviewDate' ? sort?.order : undefined,
      sortDirections: ['descend', 'ascend'],
      sorter: (a, b) => {
        let aTimestamp = a?.interviewDate ? moment(a?.interviewDate).unix() : 0;
        let bTimestamp = b?.interviewDate ? moment(b?.interviewDate).unix() : 0;
        return aTimestamp - bTimestamp > 0 ? 1 : -1;
      },
      fieldProps: {
        placeholder: 'Interview Date',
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
      filters: true,
      filterSearch: true,
      valueEnum: interviewDatesEnumList,
    },
    {
      title: 'Skills',
      dataIndex: 'skillIds',
      valueType: 'select',
      sortDirections: ['descend', 'ascend'],
      // sorter: (a, b) => a.skillIds.localeCompare(b.skillIds),
      formItemProps: {
        rules: [
          {
            required: true,
            message: 'Skills are required',
          },
        ],
      },
      fieldProps: { mode: 'multiple', placeholder: 'Skills' },
      render: (text, entity, _, action, schema) => (
        <ProTableEditableField
          text={text}
          entity={entity}
          action={action}
          schema={schema}
          render={(values: string[]) => getSkillList(values)}
          // render={(values: string[]) => {
          //   getSkillList(values);
          // }}
          getOptions={async () =>
            skills?.map((skill) => ({ label: skill.skillName, value: skill.id }))
          }
          onSave={handleUpdate}
        />
      ),
      filters: true,
      filterSearch: true,
      valueEnum: skillsEnumList,
    },
    {
      title: 'Proposed Resource',
      dataIndex: 'resourceId',
      valueType: 'select',
      defaultSortOrder: sort?.field === 'resourceId' ? sort?.order : undefined,
      sortDirections: ['descend', 'ascend'],
      sorter: (a, b) => {
        return a?.resourceName?.localeCompare(b?.resourceName);
      },
      formItemProps: {
        rules: [
          {
            required: true,
            message: 'Resource is required',
          },
        ],
      },
      fieldProps: {
        placeholder: 'Proposed Resource',
      },
      render: (text, entity, _, action, schema) => (
        <ProTableEditableField
          text={text}
          entity={entity}
          action={action}
          schema={schema}
          onSave={handleUpdate}
          getOptions={async () =>
            resources.map((resource) => ({
              label: (
                <div
                  style={{
                    cursor: 'pointer',
                  }}
                  id="resourceDivContainer"
                  onClick={() => {
                    handleOpenSummaryModal(resource);
                  }}>
                  {resource.resourceName}
                </div>
              ),
              value: resource.id,
            }))
          }
          handleOnClickEdit={(isEdit: boolean) => {
            setIsOpenSummaryModal(!isEdit);
          }}
        />
      ),
      filters: true,
      filterSearch: true,
      valueEnum: proposedResourceEnumList,
    },
    {
      title: 'Return %',
      dataIndex: 'returnPercentage',
      defaultSortOrder: sort?.field === 'returnPercentage' ? sort?.order : undefined,
      sortDirections: ['descend', 'ascend'],
      sorter: (a, b) => a - b,
      formItemProps: {
        rules: [
          ({ getFieldValue }) => ({
            validator(_, value) {
              if (!value) {
                return Promise.resolve();
              }
              if (isNaN(parseInt(value))) {
                return Promise.reject(new Error('Return percentage should be valid'));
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
        ],
      },
      fieldProps: {
        placeholder: 'Return %',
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
      filters: true,
      filterSearch: true,
      valueEnum: returnValuesEnumList,
    },
    {
      title: 'Status',
      dataIndex: 'statusId',
      valueType: 'select',
      defaultSortOrder: sort?.field === 'statusId' ? sort?.order : undefined,
      sortDirections: ['descend', 'ascend'],
      sorter: (a, b) => a - b,
      formItemProps: {
        rules: [
          {
            required: true,
            message: 'Status is required',
          },
        ],
      },
      fieldProps: {
        placeholder: 'Status',
      },
      render: (text, entity, _, action, schema) => (
        <ProTableEditableField
          text={text}
          entity={entity}
          action={action}
          schema={schema}
          render={(value: any) => getJobStatus(value)}
          getOptions={async () =>
            statusList.map((status) => ({ label: status.name, value: status.id }))
          }
          onSave={handleUpdate}
        />
      ),
      filters: true,
      filterSearch: true,
      valueEnum: statusEnumList,
    },
    {
      title: 'GP %',
      dataIndex: 'grossProfit',
      defaultSortOrder: sort?.field === 'grossProfit' ? sort?.order : undefined,
      sortDirections: ['descend', 'ascend'],
      formItemProps: {
        rules: [
          ({ getFieldValue }) => ({
            validator(_, value) {
              if (!value) {
                return Promise.resolve();
              }
              if (isNaN(parseInt(value))) {
                return Promise.reject(new Error('Gross Profit should be valid'));
              }
              return Promise.resolve();
            },
          }),
          {
            pattern: numberRegEx,
            message: 'Value cannot be accepted',
          },
        ],
      },
      fieldProps: {
        placeholder: 'GP %',
      },
      sorter: (a, b) => a?.gp - b?.gp,
      render: (text, entity, _, action, schema) => (
        <ProTableEditableField
          text={text}
          entity={entity}
          action={action}
          schema={schema}
          onSave={handleUpdate}
        />
      ),
      filters: true,
      filterSearch: true,
      valueEnum: grossProfitEnumList,
    },
    {
      title: 'Job Location',
      dataIndex: 'jobLocation',
      valueType: 'text',
      defaultSortOrder: sort?.field === 'jobLocation' ? sort?.order : undefined,
      sortDirections: ['descend', 'ascend'],
      sorter: (a, b) => {
        if (!isNull(a?.jobLocation) && !isNull(b?.jobLocation)) {
          return a?.jobLocation.localeCompare(b?.jobLocation);
        } else {
          return 1;
        }
      },
      fieldProps: {
        placeholder: 'Job Location',
      },
      formItemProps: {
        rules: [
          {
            max: 50,
            message: 'Job location must be less than 50 characters',
          },
        ],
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
      filters: true,
      filterSearch: true,
      valueEnum: jobLocationEnumList,
    },
    {
      title: 'Remote Working',
      dataIndex: 'remoteWorking',
      valueType: 'select',
      defaultSortOrder: sort?.field === 'remoteWorking' ? sort?.order : undefined,
      sortDirections: ['descend', 'ascend'],
      sorter: (a, b) => {
        if (!isNull(a?.remoteWorking) && !isNull(b?.remoteWorking)) {
          return a?.remoteWorking.localeCompare(b?.remoteWorking);
        } else {
          return 1;
        }
      },
      fieldProps: {
        placeholder: 'Remote Working',
      },
      render: (text, entity, _, action, schema) => (
        <ProTableEditableField
          text={text}
          entity={entity}
          action={action}
          schema={schema}
          getOptions={async () =>
            REMOTE_WORKING.map((element) => ({
              label: element.label,
              value: element.value,
            }))
          }
          onSave={handleUpdate}
        />
      ),
      filters: true,
      filterSearch: true,
      valueEnum: remoteWorkingEnumList,
    },
    {
      title: 'Actions',
      dataIndex: 'actions',
      fixed: 'right',
      width: 70,
      render: (_, record: { key: React.Key }) => (
        <Space className="pipeline-action-column">
          <Tooltip title="View Resource">
            <a
              onClick={() => {
                handleResourceViewModal(record);
              }}>
              <EyeOutlined />
            </a>
          </Tooltip>
          <Tooltip title="Delete" placement="topLeft">
            <Popconfirm
              placement="topRight"
              title="Are you sure you want to delete this job?"
              okText="Yes"
              cancelText="No"
              onConfirm={() => handleDelete(record.key)}>
              <DeleteOutlined className="pipeline-delete" />
            </Popconfirm>
          </Tooltip>
        </Space>
      ),
    },
  ];

  const showNewJobModal = () => {
    setIsNewJobModalOpen(true);
  };

  const handleJobModalSave = () => {
    setIsNewJobModalOpen(false);
  };

  const handleJobModalCancel = () => {
    setIsNewJobModalOpen(false);
    setCurrentJob(initJobObject);
    // setOperation(null);
  };

  const handleResourceViewModal = (records: any) => {
    const id = records.resId;
    if (id) {
      dispatch({
        type: 'resource/fetchById',
        id: id,
        payload: {},
      });
      setIsOpenResourceModal(true);
    }
  };
  const caluculateContractDaysLeft = (endDate: number) => {
    const endDateFormat = moment(
      convertTimeUnixToCompanyTimezone(endDate, 'YYYY-MM-DD'),
      'YYYY-MM-DD'
    ).endOf('days');
    const currentDay = moment().endOf('days');
    const contractDaysLeft = moment.duration(endDateFormat.diff(currentDay)).asDays();
    return Math.floor(contractDaysLeft);
  };

  const filterJobStatus = (startDate: number, endDate: number) => {
    const currentDate = moment().unix();
    if (currentDate >= startDate && currentDate <= endDate) {
      return 'Current';
    } else if (startDate > currentDate) {
      return 'Future';
    } else if (endDate < currentDate) {
      return 'Past';
    } else {
      return;
    }
  };
  const processData = (data: any) => {
    return data?.list?.map(
      ({
        id,
        client,
        accountManager,
        rate,
        startDate,
        endDate,
        interviewDate,
        resources,
        returnPercentage,
        skills,
        status,
        expectedEndDate,
        comments,
        clientContact,
        grossProfit,
        resourceName,
        jobLocation,
        remoteWorking,
        monthlyAllocation
      }: any) => {
        const skillIds = skills ? JSON.parse(skills)?.map((skill: any) => skill.id) : [];
        const resourceList = resources
          ? JSON.parse(resources)
              ?.sort((a: any, b: any) => b?.createdAt - a?.createdAt)
              .filter((resource: any) => resource.isAssigned)
          : [];

        const finalData = {
          key: id,
          id,
          clientId: client.id,
          accountManagerId: accountManager.id,
          rate,
          startDate: convertTimeUnixToCompanyTimezone(startDate, 'MM/DD/YYYY'),
          endDate: convertTimeUnixToCompanyTimezone(endDate, 'MM/DD/YYYY'),
          interviewDate: interviewDate
            ? convertTimeUnixToCompanyTimezone(interviewDate, 'MM/DD/YYYY')
            : null,
          resourceId:
            resourceList?.[0] && !resourceList?.[0].isResigned
              ? resourceList?.[0].id
              : resourceList?.[0].name,
          returnPercentage,
          skillIds: [...new Set(skillIds)],
          statusId: status.id,
          expectedEndDate: expectedEndDate
            ? convertTimeUnixToCompanyTimezone(expectedEndDate, 'MM/DD/YYYY')
            : null,
          comments: comments ? comments?.trim() : null,
          clientContact: clientContact ? clientContact?.trim() : null,
          contractDaysLeft: caluculateContractDaysLeft(endDate),
          grossProfit: grossProfit,
          isResigned: resourceList?.[0] ? resourceList?.[0].isResigned : 0,
          resId: resourceList?.[0] ? resourceList?.[0].id : '',
          page: 'pipeline',
          jobStatus: filterJobStatus(startDate, endDate),
          resourceName: resourceName,
          jobLocation: jobLocation ? jobLocation?.trim() : null,
          remoteWorking: remoteWorking ? remoteWorking : null,
          monthlyAllocation: monthlyAllocation
        };
        return {
          ...finalData,
        };
      }
    );
  };

  const createQueryOptions = (params: any, sort: any, filter: any) => {
    let queryOptions = {
      params, // pagesize ,currentpage, keywords
      sort,
      filter,
      type: 'jobList',
      currentDate: moment().unix(),
    };
    if (queryOptions?.filter?.clientId) {
      const clientName = queryOptions?.filter?.clientId.map((index: any) => {
        return clientNameEnumList[index].text;
      });

      const filter = {
        ...queryOptions?.filter,
        clientName: clientName,
      };
      queryOptions = {
        ...queryOptions,
        filter: filter,
      };
    }

    if (queryOptions?.filter?.accountManagerId) {
      const accntManager = queryOptions?.filter?.accountManagerId.map((index: any) => {
        return accountManagerEnumList[index].text;
      });
      const filter = {
        ...queryOptions?.filter,
        accntManager: accntManager,
      };

      queryOptions = {
        ...queryOptions,
        filter: filter,
      };
    }

    if (queryOptions?.filter?.rate) {
      const rate = queryOptions?.filter?.rate.map((index: any) => {
        return jobRateEnumList[index].text;
      });

      const filter = {
        ...queryOptions?.filter,
        rate: rate,
      };

      queryOptions = {
        ...queryOptions,
        filter: filter,
      };
    }

    if (queryOptions?.filter?.startDate) {
      const startDate = queryOptions?.filter?.startDate.map((index: any) => {
        return startDatesEnumList[index].value;
      });
      const filter = {
        ...queryOptions?.filter,
        startDate: startDate,
      };

      queryOptions = {
        ...queryOptions,
        filter: filter,
      };
    }

    if (queryOptions?.filter?.endDate) {
      const endDate = queryOptions?.filter?.endDate.map((index: any) => {
        return endDatesEnumList[index].value;
      });
      const filter = {
        ...queryOptions?.filter,
        endDate: endDate,
      };

      queryOptions = {
        ...queryOptions,
        filter: filter,
      };
    }

    if (queryOptions?.filter?.expectedEndDate) {
      const expectedEndDate = queryOptions?.filter?.expectedEndDate.map((index: any) => {
        return expectedEndDatesEnumList[index].value;
      });

      const filter = {
        ...queryOptions?.filter,
        expectedEndDate: expectedEndDate,
      };

      queryOptions = {
        ...queryOptions,
        filter: filter,
      };
    }

    if (queryOptions?.filter?.interviewDate) {
      const interviewDate = queryOptions?.filter?.interviewDate.map((index: any) => {
        return interviewDatesEnumList[index].value;
      });
      const filter = {
        ...queryOptions?.filter,
        interviewDate: interviewDate,
      };

      queryOptions = {
        ...queryOptions,
        filter: filter,
      };
    }

    if (queryOptions?.filter?.skillIds) {
      const skillIds = queryOptions?.filter?.skillIds.map((index: any) => {
        return skillsEnumList[index].text;
      });

      const filter = {
        ...queryOptions?.filter,
        skills: skillIds,
      };

      queryOptions = {
        ...queryOptions,
        filter: filter,
      };
    }

    if (queryOptions?.filter?.resourceId) {
      const resourceId = queryOptions?.filter?.resourceId.map((index: any) => {
        return proposedResourceEnumList[index].text;
      });

      const filter = {
        ...queryOptions?.filter,
        resourceId: resourceId,
      };

      queryOptions = {
        ...queryOptions,
        filter: filter,
      };
    }

    if (queryOptions?.filter?.returnPercentage) {
      const returnPercentage = queryOptions?.filter?.returnPercentage.map(
        (index: any) => {
          return returnValuesEnumList[index].text;
        }
      );
      const filter = {
        ...queryOptions?.filter,
        returnPercentage: returnPercentage,
      };

      queryOptions = {
        ...queryOptions,
        filter: filter,
      };
    }

    if (queryOptions?.filter?.statusId) {
      const statusId = queryOptions?.filter?.statusId.map((index: any) => {
        return statusEnumList[index].text;
      });

      const filter = {
        ...queryOptions?.filter,
        status: statusId,
      };

      queryOptions = {
        ...queryOptions,
        filter: filter,
      };
    }

    if (queryOptions?.filter?.grossProfit) {
      const grossProfit = queryOptions?.filter?.grossProfit.map((index: any) => {
        return grossProfitEnumList[index].text;
      });

      const filter = {
        ...queryOptions?.filter,
        grossProfit: grossProfit,
      };

      queryOptions = {
        ...queryOptions,
        filter: filter,
      };
    }

    if (queryOptions?.filter?.clientContact) {
      const clientContact = queryOptions?.filter?.clientContact.map((index: any) => {
        return clientContactEnumList[index].text;
      });

      const filter = {
        ...queryOptions?.filter,
        clientContact: clientContact,
      };

      queryOptions = {
        ...queryOptions,
        filter: filter,
      };
    }

    if (queryOptions?.filter?.jobStatus) {
      const jobStatus = queryOptions?.filter?.jobStatus.map((index: any) => {
        return jobStatusEnumList[index].value;
      });

      const filter = {
        ...queryOptions?.filter,
        jobStatus: jobStatus,
      };

      queryOptions = {
        ...queryOptions,
        filter: filter,
      };
    }
    if (queryOptions?.filter?.jobLocation) {
      const jobLocation = queryOptions?.filter?.jobLocation.map((index: any) => {
        return jobLocationEnumList[index].text;
      });
      const filter = {
        ...queryOptions?.filter,
        jobLocation: jobLocation,
      };
      queryOptions = {
        ...queryOptions,
        filter: filter,
      };
    }
    if (queryOptions?.filter?.remoteWorking) {
      const remoteWorking = queryOptions?.filter?.remoteWorking.map((index: any) => {
        return remoteWorkingEnumList[index].value;
      });
      const filter = {
        ...queryOptions?.filter,
        remoteWorking: remoteWorking,
      };
      queryOptions = {
        ...queryOptions,
        filter: filter,
      };
    }

    if (queryOptions?.filter?.monthlyAllocation) {
      const monthlyAllocation = queryOptions?.filter?.monthlyAllocation.map((index: any) => {
        return jobMonthlyAllocationEnumList[index].text;
      });

      const filter = {
        ...queryOptions?.filter,
        monthlyAllocation: monthlyAllocation,
      };

      queryOptions = {
        ...queryOptions,
        filter: filter,
      };
    }

    return queryOptions;
  };
  // let tableData = [];
  const requst = async (params: any, sort: any, filter: any) => {
    const queryOptions = createQueryOptions(params, sort, filter);
    const filterData = pickBy(queryOptions?.filter, identity);

    const query = pickBy(
      {
        ...queryOptions,
        filter: filterData,
      },
      identity
    );
    setQueryFilter(query);
    const res = await queryJobs(query);

    const data = res?.data?.data;
    const finalData = await processData(data);

    return {
      data: finalData,
      success: true,
      total: data?.count,
    };
  };

  const handleReportExport = async (values: any) => {
    setIsExport(false);
    const data = values;
    const queryOptions = {
      currentDate: queryFilter?.currentDate,
      filter: queryFilter?.filter,
      params: {
        current: 0,
        filterType: queryFilter?.params?.filterType,
        keywords: '',
        pageSize: 0,
      },
      sort: queryFilter?.sort,
      type: queryFilter?.type,
    };
    const response = await exportReport(data, queryOptions);
    if (response?.status === 201) {
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
      }, 2000);
    }
  };

  return (
    <>
      <Access
        accessible={access.canViewPipeline}
        fallback={<Alert message="Access Denied" banner />}>
        <Row>
          <Col span={24}>
            <Card
              title="Jobs"
              headStyle={{
                fontSize: '16pt',
              }}
              bordered={false}
              extra={
                <Space>
                  <Button
                    className="pipeline-export-btn"
                    onClick={() => setIsExport(true)}>
                    <ExportOutlined />
                    Export
                  </Button>
                  <Button type="primary" onClick={showNewJobModal}>
                    Add Job
                  </Button>
                </Space>
              }>
              <IntlProvider value={enUSIntl}>
                {!isLoading ? (
                  <ProTable<{}, { keywords: string; filterType: string }>
                    columns={columns}
                    rowClassName={(records: any, index) => {
                      if (records?.contractDaysLeft <= 15) {
                        return 'pipeline-selected-row-color';
                      } else if (records?.isResigned) {
                        return 'pipeline-disabled-row';
                      } else {
                        if (index % 2 == 0) {
                          return 'pipeline-even-row-color';
                        } else {
                          return 'pipeline-odd-row-color';
                        }
                      }
                    }}
                    params={{ keywords, filterType }}
                    dataSource={processData(jobs)}
                    request={requst}
                    onRequestError={(err) => {
                      console.log('err', err);
                    }}
                    actionRef={ref}
                    rowKey="key"
                    scroll={{ x: 'max-content' }}
                    toolBarRender={(action) => [
                      <Select
                        className="pipeline-state-selector"
                        defaultValue={filterType}
                        options={JOB_TYPES}
                        onSelect={(value: any) => {
                          setFiltertType(value);
                        }}
                      />,
                      <Input.Search
                        className="pipeline-search-bar"
                        defaultValue={keywords}
                        onSearch={(value) => {
                          setKeywords(value);
                          ref.current?.reset();
                          ref.current?.reload();
                        }}
                        placeholder={
                          'Search Jobs by Client Name, Account Manager, Rate, Skills, Proposed Resource or Status'
                        }
                        onChange={async (e) => {
                          await new Promise((resolve) => setTimeout(resolve, 1000));
                          ref?.current?.reset();
                          setKeywords(e?.target.value ? e?.target.value : '');
                        }}
                      />,
                    ]}
                    dateFormatter="string"
                    onChange={(pagination: any, _, sort: any) => {
                      updateTableConfig(TABLE_NAME, {
                        pageSize: pagination?.pageSize,
                        sort: {
                          field: sort?.field,
                          order: sort?.order,
                        },
                      });
                    }}
                    search={false}
                    pagination={{
                      showTotal: (total, range) => (
                        <div>{`showing ${range[0]}-${range[1]} of ${total} total items`}</div>
                      ),
                      defaultPageSize: pageSize,
                      showSizeChanger: true,
                    }}
                    columnsStateMap={columnsStateMap}
                    onColumnsStateChange={(map) => {
                      updateTablePreference(TABLE_NAME, map);
                      setColumnsStateMap(map);
                    }}
                  />
                ) : (
                  <SkeletonTable active loading />
                )}
              </IntlProvider>
              <JobModal
                visible={isNewJobModalOpen}
                onOk={handleJobModalSave}
                onCancel={handleJobModalCancel}
                job={currentJob}
                handleSubmit={handleSaveOrUpdate}
                dispatch={dispatch}
                isCreatingOrUpdating={isCreatingOrUpdating}
                clients={clients}
                resources={resources}
                skills={skills}
                statusList={statusList}
                users={users}
                createNewClient={handleCreateNewClient}
              />
              <AllResourceViewModal
                onCancle={() => {
                  setIsOpenResourceModal(false);
                }}
                visible={isOpenResourceModal}
                resource={currentResource}
                levels={levels}
                divisions={divisions}
                employeeType={employeeTypes}
              />
            </Card>
          </Col>
        </Row>
        <ResourceSummaryModal
          isModalVisible={isOpenSummaryModal}
          handleOk={() => setIsOpenSummaryModal(false)}
          handleCancel={() => setIsOpenSummaryModal(false)}
          resource={currentResource}
          loading={isFetchingCurrentResource}
          onResourceUpdateComplete={onResourceUpdateComplete}
          onJobUpdateComplete={onResourceUpdateComplete}
          onLeaveUpdateComplete={fetchLeaves}
        />
        <ReportExportModal
          title={
            filterType === 'currentJobs'
              ? 'Export Current Jobs Report'
              : filterType === 'pastJobs'
              ? 'Export Past Jobs Report'
              : filterType === 'futureJobs'
              ? 'Export Future Jobs Report'
              : 'Export All Jobs Report'
          }
          visible={isExport}
          onCancle={() => setIsExport(false)}
          onOk={() => setIsExport(false)}
          handleExport={handleReportExport}
        />
        <Modal
          visible={success}
          footer={null}
          closable={false}
          className="pipeline-success-modal">
          <div className="pipeline-success-modal-container">
            <CheckCircleFilled className="pipeline-check-circle-icon" />
            <div className="pipeline-success-message-container">
              Your report is sent successfully
            </div>
          </div>
        </Modal>
      </Access>
    </>
  );
};

export default connect(
  ({
    job,
    client,
    resource,
    division,
    skill,
    status,
    user,
    loading,
    level,
    type,
  }: ConnectState) => {
    return {
      jobs: job.jobs,
      clients: client.clients,
      resources: resource.resources,
      users: user.users,
      skills: skill.skillList,
      statusList: status.statusList?.result,
      loading: loading.models.job,
      isCreatingJob: loading.effects['job/create'],
      isUpdatingJob: loading.effects['job/update'],
      isFetchingUsers: loading.effects['user/fetch'],
      isFetchingClients: loading.effects['client/fetch'],
      isFetchingResources: loading.effects['resource/fetch'],
      isFetchingSkills: loading.effects['skill/fetchSkillList'],
      isFetchingStatus: loading.effects['status/fetch'],
      currentResource: resource.currentResource,
      levels: level.levelList,
      divisions: division.divisions.result,
      employeeTypes: type.empTypeList,
      isFetchingCurrentResource: loading.effects['resource/fetchById'],
    };
  }
)(JobList);

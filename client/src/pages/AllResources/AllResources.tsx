import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Access, Resource, useAccess } from 'umi';
import {
  Alert,
  Layout,
  Row,
  Col,
  Button,
  Card,
  Space,
  Popconfirm,
  Input,
  Tag,
  Tooltip,
  Select,
  Modal,
} from 'antd';
import {
  DeleteOutlined,
  EyeOutlined,
  PlusCircleOutlined,
  MinusCircleOutlined,
  ExclamationCircleOutlined,
  ExportOutlined,
  CheckCircleFilled,
} from '@ant-design/icons';
import { AllResourceModal } from './components/addResourceModal';
import type { Dispatch, ConnectProps } from 'umi';
import { connect } from 'umi';
import type { ConnectState } from '@/models/connect';
import type { ProColumns, ColumnsState } from '@ant-design/pro-table';
import { IntlProvider, enUSIntl } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import {
  pickBy,
  identity,
  isEmpty,
  isNull,
  isUndefined,
  hasIn,
  trim,
  uniqBy,
} from 'lodash';
import { queryResource } from '@/services/resource';
import moment from 'moment';
import ProTableEditableField from '@/components/ProTableEditableField';
import ResourceSummaryModal from '../ReturningAvailable/ResourceSummaryModal';
import SkeletonTable from '@/components/Skeleton/Table';
import {
  SHORE_TYPE,
  RESOURCE_CONTRACT_TYPE,
  RESOURCE_TYPE,
  RESOURCE_STATUS_OPTIONS,
} from '@/constants/index';
import {
  getTablePreference,
  updateTablePreference,
  convertTimeUnixToCompanyTimezone,
  getTableConfig,
  updateTableConfig,
} from '@/utils/utils';
import './allresources.less';
import { ResignationNote } from './components/resignationNote';
import { getSession } from '@/session/auth';
import ReportExportModal from '@/components/ReportExport';
import { exportReport } from '@/services/report';

moment.locale('en');
type ResourceProps = {
  dispatch: Dispatch;
  levelList?: any[];
  skillList?: any[];
  divisionList?: any[];
  loading?: boolean;
  isCreatingResource: boolean;
  isUpdatingResource: boolean;
  isFetchingCurrentResource: boolean;
  selectedResource: Resource;
  isFetchingResources: boolean;
  isFetchingDivisions: boolean;
  isFetchingLevelList: boolean;
  employeeTypes?: any[];
  resources: any[];
} & ConnectProps;

interface ActionType {
  reload: (resetPageIndex?: boolean) => void;
  reloadAndRest: () => void;
  reset: () => void;
  clearSelected?: () => void;
  startEditable: (rowKey: Key) => boolean;
  cancelEditable: (rowKey: Key) => boolean;
}

const initialResourceObject = {
  key: '',
  id: '',
  resourceName: '',
  divisionName: '',
  levelName: '',
  recruitementDate: '',
  skillName: [],
  location: ' ',
  address: ' ',
  email: ' ',
  phoneNumber: '',
  costPerDay: '',
};

const AllResources: React.FC<ResourceProps> = (props) => {
  const {
    dispatch,
    levelList,
    skillList,
    divisionList,
    isCreatingResource,
    isUpdatingResource,
    isFetchingCurrentResource,
    selectedResource,
    isFetchingResources,
    isFetchingDivisions,
    isFetchingLevelList,
    employeeTypes,
    resources,
  } = props;

  const access = useAccess();
  const ref = useRef<ActionType>();
  const regex = new RegExp(/^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{0,}$/im);
  const [currentResource, setCurrentResource] = useState<any>();
  const [isOpenNewModal, setIsOpenNewModal] = useState<boolean>(false);
  const [searchKeyword, setSearchKeyword] = useState<string>('');
  const [isOpenSummaryModal, setIsOpenSummaryModal] = useState<boolean>(false);
  const [isExport, setIsExport] = useState<boolean>(false);
  const [queryFilter, setQueryFilter] = useState<any>({});
  const [success, setSuccess] = useState<boolean>(false);
  const [columnsStateMap, setColumnsStateMap] = useState<Record<string, ColumnsState>>({
    description: {
      show: false,
    },
  });
  const isNew = isEmpty(currentResource) ? true : false;
  const isCreatingOrUpdating = isCreatingResource || isUpdatingResource;

  const isLoading = isFetchingDivisions || isFetchingLevelList || isFetchingResources;
  const numberRegEx = new RegExp(/^\d+(\.\d{1,2})?$/);
  const [pageSize, setPageSize] = useState<number>(10);
  const [sort, setSort] = useState<any>({});
  const [openResignationNote, setOpenResignationNote] = useState<boolean>(false);
  const [resignRowData, setResignRowData] = useState<any>({});
  const { companyTimezone } = getSession();

  const TABLE_NAME = 'all_resources';

  // Todo: temp fix for refresh protable;
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [resourceFilterType, setResourceFilterType] =
    useState<string>('active_resources');

  const createQueryOptions = (params: any, sort: any, filter: any) => {
    let queryOptions = {
      params,
      sort,
      filter,
      type: 'resourceList',
    };
    if (queryOptions.filter?.employeeCode) {
      const employeeCode = queryOptions.filter?.employeeCode.map((index: any) => {
        return employeeCodeEnumValues[index]?.text;
      });
      const filter = {
        ...queryOptions?.filter,
        employeeCode: employeeCode,
      };
      queryOptions = {
        ...queryOptions,
        filter: filter,
      };
    }
    if (queryOptions.filter?.name) {
      const resource = queryOptions.filter?.name.map((index: any) => {
        return resourceEnumValues[index]?.text;
      });
      const filter = {
        ...queryOptions?.filter,
        name: resource,
      };
      queryOptions = {
        ...queryOptions,
        filter: filter,
      };
    }

    if (queryOptions.filter?.employeeTypeId) {
      const employeeType = queryOptions.filter?.employeeTypeId.map((index: any) => {
        return employeeTypeEnumValues[index]?.value;
      });
      const filter = {
        ...queryOptions?.filter,
        employeeType: employeeType,
      };
      queryOptions = {
        ...queryOptions,
        filter: filter,
      };
    }

    if (queryOptions.filter?.divisionId) {
      const division = queryOptions.filter?.divisionId.map((index: any) => {
        return divisionsEnumValue[index]?.value;
      });
      const filter = {
        ...queryOptions?.filter,
        divisionId: division,
      };
      queryOptions = {
        ...queryOptions,
        filter: filter,
      };
    }

    if (queryOptions.filter?.statusChangedDate) {
      const statusChangedDate = queryOptions.filter?.statusChangedDate.map(
        (index: any) => {
          return statusChangedDateEnumList[index]?.value;
        }
      );

      const filter = {
        ...queryOptions?.filter,
        statusChangedDate,
      };
      queryOptions = {
        ...queryOptions,
        filter: filter,
      };
    }

    if (queryOptions.filter?.levelId) {
      const level = queryOptions.filter?.levelId.map((index: any) => {
        return levelsEnumValue[index]?.value;
      });
      const filter = {
        ...queryOptions?.filter,
        levelId: level,
      };
      queryOptions = {
        ...queryOptions,
        filter: filter,
      };
    }

    if (queryOptions.filter?.contractStartDate) {
      const contractStartDate = queryOptions.filter?.contractStartDate.map(
        (index: any) => {
          return contractStartDateEnumList[index]?.value;
        }
      );

      const filter = {
        ...queryOptions?.filter,
        contractStartDate,
      };
      queryOptions = {
        ...queryOptions,
        filter: filter,
      };
    }

    if (queryOptions.filter?.contractEndDate) {
      const contractEndDate = queryOptions.filter?.contractEndDate.map((index: any) => {
        return contractEndDateEnumList[index]?.value;
      });

      const filter = {
        ...queryOptions?.filter,
        contractEndDate: contractEndDate,
      };
      queryOptions = {
        ...queryOptions,
        filter: filter,
      };
    }

    if (queryOptions.filter?.skillIds) {
      const skills = queryOptions.filter?.skillIds.map((index: any) => {
        return skillsEnumValue[index]?.text;
      });

      const filter = {
        ...queryOptions?.filter,
        skills: skills,
      };

      queryOptions = {
        ...queryOptions,
        filter: filter,
      };
    }

    if (queryOptions.filter?.location) {
      const location = queryOptions.filter?.location.map((index: any) => {
        return locationEnumList[index]?.text;
      });

      const filter = {
        ...queryOptions?.filter,
        location: location,
      };

      queryOptions = {
        ...queryOptions,
        filter: filter,
      };
    }

    if (queryOptions.filter?.shore) {
      const shore = queryOptions.filter?.shore.map((index: any) => {
        return shorTypeEnumList[index]?.value;
      });

      const filter = {
        ...queryOptions?.filter,
        shore: shore,
      };

      queryOptions = {
        ...queryOptions,
        filter: filter,
      };
    }

    if (queryOptions.filter?.address) {
      const address = queryOptions.filter?.address.map((index: any) => {
        return addressEnumList[index]?.text;
      });

      const filter = {
        ...queryOptions?.filter,
        address: address,
      };

      queryOptions = {
        ...queryOptions,
        filter: filter,
      };
    }
    if (queryOptions.filter?.email) {
      const email = queryOptions.filter?.email.map((index: any) => {
        return emailEnumList[index]?.text;
      });

      const filter = {
        ...queryOptions?.filter,
        email: email,
      };
      queryOptions = {
        ...queryOptions,
        filter: filter,
      };
    }
    if (queryOptions.filter?.phoneNo) {
      const phoneNumber = queryOptions.filter?.phoneNo.map((index: any) => {
        return phoneNumberEnumList[index]?.text;
      });
      const filter = {
        ...queryOptions?.filter,
        phoneNumber: phoneNumber,
      };
      queryOptions = {
        ...queryOptions,
        filter: filter,
      };
    }
    if (queryOptions.filter?.costPerDay) {
      const costPerDay = queryOptions.filter?.costPerDay.map((index: any) => {
        return costPerDayEnumList[index]?.text;
      });

      const filter = {
        ...queryOptions?.filter,
        costPerDay: costPerDay,
      };
      queryOptions = {
        ...queryOptions,
        filter: filter,
      };
    }
    if (queryOptions.filter?.contractType) {
      const contractType = queryOptions.filter?.contractType.map((index: any) => {
        return contractTypeEnumList[index]?.value;
      });
      const filter = {
        ...queryOptions?.filter,
        contractType: contractType,
      };

      queryOptions = {
        ...queryOptions,
        filter: filter,
      };
    }
    if (queryOptions.filter?.salary) {
      const salary = queryOptions.filter?.salary.map((index: any) => {
        return salaryEnumList[index]?.text;
      });

      const filter = {
        ...queryOptions?.filter,
        salary: salary,
      };

      queryOptions = {
        ...queryOptions,
        filter: filter,
      };
    }

    if (queryOptions.filter?.staffCare) {
      const staffCare = queryOptions.filter?.staffCare.map((index: any) => {
        return staffCareEnumList[index]?.text;
      });
      const filter = {
        ...queryOptions?.filter,
        staffCare: staffCare,
      };
      queryOptions = {
        ...queryOptions,
        filter: filter,
      };
    }

    if (queryOptions.filter?.statusOption) {
      const statusOption = queryOptions.filter?.statusOption.map((index: any) => {
        return statusEnumList[index]?.value;
      });
      const filter = {
        ...queryOptions?.filter,
        statusOption: statusOption,
      };

      queryOptions = {
        ...queryOptions,
        filter: filter,
      };
    }
    return queryOptions;
  };

  let tableData = [];
  const request = async (params: any, sort: any, filter: any) => {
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

    const response = await queryResource(query);
    const data = response.data.data;
    tableData = data?.result?.map(
      ({
        id,
        address,
        costPerDay,
        division,
        email,
        levels,
        location,
        phoneNumber,
        recruitementDate,
        resourceName,
        skills,
        employeeCode,
        employee_type,
        contractStartDate,
        contractEndDate,
        shore,
        contractType,
        salary,
        staffCare,
        isResigned,
        statusChangedDate,
        comments,
        isReRecruit,
        statusOption,
      }: any) => {
        const skillList = JSON.parse(skills);
        const skillNames = skillList.map((skill: any) => {
          return <Tag key={skill.id}>{skill.skillName}</Tag>;
        });
        const skillIds = skills
          ? JSON.parse(skills)?.map((skill: any) => skill.skillId)
          : [];
        const finalData = {
          key: id,
          id,
          name: resourceName?.trim(),
          divisionName: division.divisionName,
          levelName: levels.shortName,
          location: location === ' ' ? null : location?.trim(),
          address: address === ' ' ? null : address?.trim(),
          email: email,
          phoneNo: phoneNumber,
          costPerDay: costPerDay,
          skillName: skillNames,
          divisionId: division.divisionId,
          levelId: levels.levelId,
          skillIds: [...new Set(skillIds)],
          employeeCode: employeeCode,
          employeeTypeId: employee_type.id,
          contractStartDate: contractStartDate
            ? convertTimeUnixToCompanyTimezone(contractStartDate, 'MM/DD/YYYY')
            : null,
          contractEndDate: contractEndDate
            ? convertTimeUnixToCompanyTimezone(contractEndDate, 'MM/DD/YYYY')
            : null,
          shore: shore,
          contractType: contractType,
          salary: salary,
          staffCare: staffCare ? staffCare?.trim() : null,
          employeeType: employee_type.shortName,
          contractDaysLeft: caluculateContractDaysLeft(contractEndDate),
          isResigned: isResigned ? true : false,
          statusChangedDate: statusChangedDate
            ? convertTimeUnixToCompanyTimezone(statusChangedDate, 'MM/DD/YYYY')
            : null,
          comments: comments ? comments : null,
          isReRecruit: isReRecruit ? true : false,
          statusOption: statusOption ? statusOption : null,
        };
        return {
          ...finalData,
        };
      }
    );
    if (params.current !== 1 && isEmpty(tableData)) {
      ref.current?.reset();
    }
    return {
      data: tableData,
      success: true,
      total: data?.total,
    };
  };
  const caluculateContractDaysLeft = (endDate: number) => {
    const endDateFormat = moment(
      convertTimeUnixToCompanyTimezone(endDate, 'YYYY-MM-DD'),
      'YYYY-MM-DD'
    ).endOf('days');
    const currentDay = moment().startOf('days');
    const contractDaysLeft = moment.duration(endDateFormat.diff(currentDay)).asDays();

    return Math.round(contractDaysLeft) > 0 ? Math.round(contractDaysLeft) : 0;
  };

  const onSearch = (keyword: any) => {
    setSearchKeyword(keyword);
    ref.current?.reset();
    ref.current?.reload();
  };

  const showNewModal = () => {
    setIsOpenNewModal(true);
  };

  const handleCancleModal = () => {
    setIsOpenNewModal(false);
    setCurrentResource({});
  };

  const handleSaveModal = () => {
    setIsOpenNewModal(false);
    setCurrentResource({});
  };
  const updateResource = async (key: any, values: any, successCallBack: any) => {
    if (!isEmpty(values)) {
      let data: any;
      let costPerDay: number;
      if (values?.contractStartDate) {
        data = {
          ...values,
          contractStartDate: moment(values?.contractStartDate).unix(),
        };
      } else if (values?.contractEndDate) {
        data = {
          ...values,
          contractEndDate: moment(values?.contractEndDate).unix(),
        };
      } else if (values?.statusChangedDate) {
        data = {
          ...values,
          statusChangedDate: moment(values?.statusChangedDate).unix(),
        };
      } else if (!isUndefined(values?.costPerDay)) {
        costPerDay = !isNull(values?.costPerDay) ? values?.costPerDay : 0;
        data = {
          ...values,
          costPerDay: costPerDay,
        };
      } else if (hasIn(values, 'contractType')) {
        data = {
          ...values,
          contractType: !isUndefined(values?.contractType) ? values?.contractType : null,
        };
      } else data = values;

      const resourceData = pickBy(
        {
          name: data?.name?.trim(),
          address: data?.address?.trim(),
          location: data?.location?.trim(),
          staffCare: data?.staffCare?.trim(),
        },
        identity
      );
      const params = {
        payload: {
          ...data,
          ...resourceData,
          id: key,
        },
        type: 'resource/update',
        onComplete: () => {
          ref.current?.reload();
          successCallBack(true, resourceData);
        },
      };
      await dispatch(params);
    } else {
      successCallBack(true);
    }
  };
  const getSkillList = (values: string[]) => {
    const skills = skillList?.filter((element) => values.includes(element.id));
    return !isEmpty(skills) ? (
      skills?.map((element: any) => <Tag>{element.skillName}</Tag>)
    ) : (
      <div>{'-'}</div>
    );
  };

  const handleReportExport = async (values: any) => {
    setIsExport(false);
    const data = values;
    console.log(data, values);
    const queryOptions = {
      ...queryFilter,
      currentDate: moment().unix(),
      type: 'resourceList',
    };
    const response = await exportReport(data, queryOptions);
    if (response?.status === 200) {
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
      }, 2000);
    }
  };

  const handleSubmit = async (values: any) => {
    const resourceData = {
      ...values,
      name: values?.name?.trim(),
      location: values?.location?.trim(),
      address: values?.address?.trim(),
      staffCare: values?.staffCare?.trim(),
    };
    if (isNew) {
      await dispatch({
        type: 'resource/create',
        payload: resourceData,
        onComplete: () => {
          setIsOpenNewModal(false);
          ref.current?.reload();
          ref.current?.reset();
        },
      });
    } else {
      const id = currentResource.key;
      await dispatch({
        type: 'resource/update',
        payload: { id, resourceData },
        onComplete: () => {
          setIsOpenNewModal(false);
          setCurrentResource(initialResourceObject);
          ref.current?.reload();
          ref.current?.reset();
        },
      });
    }
  };

  const fetchLevelList = useCallback(() => {
    dispatch({
      type: 'level/fetchLevelList',
      payload: {},
    });
  }, [dispatch]);

  const fetchSkillList = useCallback(() => {
    dispatch({
      type: 'skill/fetchSkillList',
      payload: {},
    });
  }, [dispatch]);

  const fetchDivisionList = useCallback(() => {
    dispatch({
      type: 'division/fetchAll',
      payload: {},
    });
  }, [dispatch]);

  const fetchEmployeeTypes = useCallback(() => {
    dispatch({
      type: 'type/fetchAll',
      payload: {},
    });
  }, [dispatch]);

  const fetchTablePreference = () => {
    const preference = getTablePreference(TABLE_NAME, columnsStateMap);
    setColumnsStateMap(preference);
  };
  const fetchTableConfiguration = () => {
    const configurations = getTableConfig(TABLE_NAME, {
      pageSize: 10,
      sort: {},
    });
    setPageSize(configurations?.pageSize);
    setSort(configurations?.sort);
  };

  const fetchResourceList = useCallback(() => {
    let queryOptions = {
      params: {},
      sort: {},
      filter: {},
      type: resourceFilterType,
    };
    dispatch({
      type: 'resource/fetch',
      payload: queryOptions,
    });
  }, [dispatch, resourceFilterType]);

  useEffect(() => {
    fetchLevelList();
    fetchSkillList();
    fetchDivisionList();
    fetchEmployeeTypes();
    fetchTablePreference();
    fetchTableConfiguration();
    fetchResourceList();
  }, [
    fetchLevelList,
    fetchSkillList,
    fetchDivisionList,
    fetchEmployeeTypes,
    fetchResourceList,
  ]);

  const handleDelete = async (records: any) => {
    await dispatch({
      type: 'resource/delete',
      payload: {
        id: records.key,
        resourceType: records?.resourceType,
      },
      onComplete: () => {
        ref.current?.reload();
      },
    });
  };

  const onResourceUpdateComplete = () => {
    setIsRefreshing(true);
    setIsRefreshing(false);
  };

  const handleOpenSummaryModal = async (records: any) => {
    const id = records.key;
    if (id) {
      dispatch({
        type: 'resource/fetchById',
        id: id,
        payload: {},
      });
      setIsOpenSummaryModal(true);
    }
  };

  const handleResignResource = async (record: any) => {
    const rowData = {
      id: record?.key,
      isResigned: record?.isResigned,
      actionType: record?.actionType,
      currentDate: moment().unix(),
    };
    if (record?.actionType !== 'activated') {
      let payload = {
        field: 'resign',
        value: moment().unix(),
        resourceId: record?.key,
      };
      await dispatch({
        type: 'resource/validateSaveData',
        payload: payload,
        onComplete: async () => {
          let resignationData = {
            ...rowData,
            statusChangedDate: record?.statusChangedDate,
            comments: record?.comments,
            isReRecruit: record?.isReRecruit,
            statusOption: record?.statusOption,
          };
          setResignRowData(resignationData);
          setOpenResignationNote(true);
        },
      });
    } else {
      const params = {
        payload: rowData,
        type: 'resource/update',
        onComplete: () => {
          ref.current?.reload();
          fetchResourceList();
        },
      };
      await dispatch(params);
    }
  };

  const handelCreateNewSkill = async (values: any) => {
    const payload = {
      skillName: values,
    };
    dispatch({
      type: 'skill/create',
      payload: payload,
      onComplete: (data: any) => {
        fetchSkillList();
        setIsRefreshing(true);
        setIsRefreshing(false);
      },
    });
  };

  const handleSubmitResignationNote = async (resignationData: any) => {
    const payload = {
      ...resignationData,
      statusChangedDate: resignationData?.statusChangedDate
        ? moment(resignationData?.statusChangedDate).unix()
        : null,
    };
    const params = {
      payload: payload,
      type: 'resource/update',
      onComplete: () => {
        ref.current?.reload();
        setOpenResignationNote(false);
        fetchResourceList();
      },
    };
    await dispatch(params);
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
  const resourceEnumValues: any = resources?.map((resource: any) => {
    return { text: resource.name };
  });

  const employeeCodeEnumValues: any = resources?.map((resource: any) => {
    return { text: resource.employee_code };
  });

  const employeeTypeEnumValues: any = employeeTypes?.map((type: any) => {
    return { text: type?.shortName, value: type?.id };
  });

  const divisionsEnumValue: any = divisionList?.map((division: any) => {
    return { text: division?.name, value: division?.id };
  });

  const levelsEnumValue: any = levelList?.map((level: any) => {
    return { text: level?.shortName, value: level?.id };
  });

  const contractStartDateEnumList: any = uniqBy(
    resources?.map((resource: any) => {
      if (resource?.contractStartDate) {
        return {
          text: convertTimeUnixToCompanyTimezone(
            resource.contractStartDate,
            'YYYY-MM-DD'
          ),
          value: resource?.contractStartDate,
        };
      } else {
        return;
      }
    }),
    'text'
  );
  const contractEndDateEnumList: any = uniqBy(
    resources?.map((resource: any) => {
      if (resource?.contractEndDate) {
        return {
          text: convertTimeUnixToCompanyTimezone(resource?.contractEndDate, 'YYYY-MM-DD'),
          value: resource?.contractEndDate,
        };
      } else {
        return;
      }
    }),
    'text'
  );

  const statusChangedDateEnumList: any = uniqBy(
    resources?.map((resource: any) => {
      if (resource?.statusChangedDate) {
        return {
          text: convertTimeUnixToCompanyTimezone(resource?.statusChangedDate, 'YYYY-MM-DD'),
          value: resource?.statusChangedDate,
        };
      } else {
        return;
      }
    }),
    'text'
  );

  const skillsEnumValue: any = skillList?.map((skill: any) => {
    return { text: skill?.skillName };
  });

  const locationEnumList: any = uniqBy(
    resources?.map((resource: any) => {
      if (trim(resource?.location).length !== 0) {
        return {
          text: resource?.location,
        };
      } else {
        return;
      }
    }),
    'text'
  );

  const shorTypeEnumList: any = SHORE_TYPE?.map((shore: any) => {
    return { text: shore?.label, value: shore?.value };
  });

  const addressEnumList: any = uniqBy(
    resources?.map((resource: any) => {
      if (trim(resource?.address).length !== 0) {
        return {
          text: resource?.address,
        };
      } else {
        return;
      }
    }),
    'text'
  );

  const emailEnumList: any = resources?.map((resource: any) => {
    return { text: resource?.email };
  });

  const phoneNumberEnumList: any = resources?.map((resource: any) => {
    if (trim(resource?.phoneNumber).length !== 0) {
      return {
        text: `${resource?.phoneNumber}`,
      };
    } else {
      return;
    }
  });

  const contractTypeEnumList: any = RESOURCE_CONTRACT_TYPE?.map((type: any) => {
    return { text: type?.label, value: type?.value };
  });

  const salaryEnumList: any = uniqBy(
    resources?.map((resource: any) => {
      if (resource?.salary) {
        return {
          text: `${resource?.salary}`,
        };
      } else {
        return;
      }
    }),
    'text'
  );
  const costPerDayEnumList: any = uniqBy(
    resources?.map((resource: any) => {
      if (resource?.costPerDay !== 0) {
        return {
          text: `${resource?.costPerDay}`,
        };
      } else {
        return;
      }
    }),
    'text'
  );

  const staffCareEnumList: any = uniqBy(
    resources?.map((resource: any) => {
      if (resource?.staffCare) {
        return { text: resource?.staffCare };
      } else {
        return;
      }
    }),
    'text'
  );
  const statusEnumList: any = RESOURCE_STATUS_OPTIONS?.map((status: any) => {
    return { text: status?.label, value: status?.value };
  });

  const columns: ProColumns[] = [
    {
      title: 'Employee ID',
      dataIndex: 'employeeCode',
      sorter: (a, b) => a?.employeeCode?.localeCompare(b?.employeeCode),
      sortDirections: ['descend', 'ascend'],
      defaultSortOrder: sort?.field === 'employeeCode' ? sort?.order : undefined,
      filters: true,
      valueEnum: employeeCodeEnumValues,
      filterSearch: true,
    },
    {
      title: 'Resource Name',
      dataIndex: 'name',
      render: (text, entity, _, action, schema) => (
        <ProTableEditableField
          text={text}
          entity={entity}
          action={action}
          schema={schema}
          onSave={updateResource}
        />
      ),
      sorter: (a, b) => a?.name?.localeCompare(b?.name),
      sortDirections: ['descend', 'ascend'],
      defaultSortOrder: sort?.field === 'name' ? sort?.order : undefined,
      filters: true,
      valueEnum: resourceEnumValues,
      filterSearch: true,
      formItemProps: {
        rules: [
          {
            required: true,
            whitespace: true,
            message: 'Resource name is required',
          },
        ],
      },
      fieldProps: {
        placeholder: 'Resource Name',
      },
    },
    {
      title: 'Employee Type',
      dataIndex: 'employeeTypeId',
      valueType: 'select',
      defaultSortOrder: sort?.field === 'employeeTypeId' ? sort?.order : undefined,
      sorter: (a, b) => {
        if (!isNull(a?.employeeType) && !isNull(b?.employeeType)) {
          return a?.employeeType?.localeCompare(b?.employeeType);
        } else {
          return true;
        }
      },
      sortDirections: ['descend', 'ascend'],
      formItemProps: {
        rules: [
          {
            required: true,
            whitespace: true,
            message: 'Employee type is required',
          },
        ],
      },
      fieldProps: {
        placeholder: 'Employee Type',
      },
      render: (text, entity, _, action, schema) => (
        <ProTableEditableField
          text={text}
          entity={entity}
          action={action}
          schema={schema}
          onSave={updateResource}
          render={(value: string[]) => {
            const employeeType = employeeTypes?.find(
              (element: any) => value === element.id
            );
            if (employeeType) {
              return (
                <Tooltip title={employeeType.type}>{employeeType?.shortName}</Tooltip>
              );
            } else {
              return <div>{'-'}</div>;
            }
          }}
          getOptions={async () =>
            employeeTypes?.map((empType) => ({
              label: <Tooltip title={empType?.type}>{empType?.shortName}</Tooltip>,
              value: empType.id,
            }))
          }
        />
      ),
      filters: true,
      valueEnum: employeeTypeEnumValues,
      filterSearch: true,
    },
    {
      title: 'Division',
      dataIndex: 'divisionId',
      valueType: 'select',
      sortDirections: ['descend', 'ascend'],
      sorter: (a, b) => a?.divisionName?.localeCompare(b?.divisionName),
      defaultSortOrder: sort?.field === 'divisionId' ? sort?.order : undefined,
      filters: true,
      valueEnum: divisionsEnumValue,
      filterSearch: true,
      formItemProps: {
        rules: [
          {
            required: true,
            message: 'Division is required',
          },
        ],
      },
      render: (text, entity, _, action, schema) => (
        <ProTableEditableField
          text={text}
          entity={entity}
          action={action}
          schema={schema}
          render={(value: string[]) => {
            const division = divisionList?.find((element: any) => value === element.id);
            return <div>{division?.name}</div>;
          }}
          getOptions={async () =>
            divisionList?.map((division) => ({
              label: division?.name,
              value: division.id,
            }))
          }
          onSave={updateResource}
        />
      ),
      fieldProps: {
        placeholder: 'Division',
      },
    },
    {
      title: 'Level',
      dataIndex: 'levelId',
      valueType: 'select',
      sortDirections: ['descend', 'ascend'],
      sorter: (a, b) => a?.levelId?.localeCompare(b?.levelId),
      defaultSortOrder: sort?.field === 'levelId' ? sort?.order : undefined,
      filters: true,
      valueEnum: levelsEnumValue,
      filterSearch: true,
      formItemProps: {
        rules: [
          {
            required: true,
            message: 'Level is required',
          },
        ],
      },
      fieldProps: {
        placeholder: 'Level',
      },
      render: (text, entity, _, action, schema) => (
        <ProTableEditableField
          text={text}
          entity={entity}
          action={action}
          schema={schema}
          getOptions={async () =>
            levelList?.map((level) => ({
              label: (
                <Tooltip placement="topLeft" title={level?.levelName}>
                  <div style={{ width: '100%' }}>{level?.shortName}</div>
                </Tooltip>
              ),
              value: level.id,
            }))
          }
          onSave={updateResource}
          render={(value: string[]) => {
            const level = levelList?.find((element: any) => value === element.id);
            return (
              <Tooltip placement="topLeft" title={level?.levelName}>
                <div style={{ width: '100%' }}>{level?.shortName}</div>
              </Tooltip>
            );
          }}
        />
      ),
    },
    {
      title: 'Contract Start Date',
      dataIndex: 'contractStartDate',
      tooltip: 'Contract Start Date',
      valueType: 'date',
      defaultSortOrder: sort?.field === 'contractStartDate' ? sort?.order : undefined,
      fieldProps: {
        placeholder: 'Contract Start Date',
      },
      render: (text, entity, _, action, schema) => (
        <ProTableEditableField
          text={text}
          entity={entity}
          action={action}
          schema={schema}
          onSave={updateResource}
        />
      ),
      sorter: (a, b) => {
        let aTimestamp = a?.contractStartDate ? moment(a?.contractStartDate).unix() : 0;
        let bTimestamp = b?.contractStartDate ? moment(b?.contractStartDate).unix() : 0;
        return aTimestamp - bTimestamp > 0 ? 1 : -1;
      },
      sortDirections: ['descend', 'ascend'],
      filters: true,
      valueEnum: contractStartDateEnumList,
      filterSearch: true,
    },
    {
      title: 'Contract End Date',
      dataIndex: 'contractEndDate',
      valueType: 'date',
      fieldProps: {
        placeholder: 'Contract End Date',
      },
      render: (text, entity, _, action, schema) => (
        <ProTableEditableField
          text={text}
          entity={entity}
          action={action}
          schema={schema}
          onSave={updateResource}
        />
      ),
      sorter: (a, b) => {
        let aTimestamp = a?.contractEndDate ? moment(a?.contractEndDate).unix() : 0;
        let bTimestamp = b?.contractEndDate ? moment(b?.contractEndDate).unix() : 0;
        return aTimestamp - bTimestamp > 0 ? 1 : -1;
      },
      sortDirections: ['descend', 'ascend'],
      defaultSortOrder: sort?.field === 'contractEndDate' ? sort?.order : undefined,
      filters: true,
      valueEnum: contractEndDateEnumList,
      filterSearch: true,
    },
    {
      title: 'Skills',
      dataIndex: 'skillIds',
      valueType: 'select',
      sortDirections: ['descend', 'ascend'],
      fieldProps: { mode: 'multiple', placeholder: 'Skills' },
      render: (text, entity, _, action, schema) => (
        <ProTableEditableField
          text={text}
          entity={entity}
          action={action}
          schema={schema}
          render={(values: string[]) => getSkillList(values)}
          getOptions={async () =>
            skillList?.map((skill) => ({ label: skill.skillName, value: skill.id }))
          }
          onSave={updateResource}
        />
      ),
      filters: true,
      valueEnum: skillsEnumValue,
      filterSearch: true,
    },
    {
      title: 'Location',
      dataIndex: 'location',
      fieldProps: {
        placeholder: 'Location',
      },
      render: (text, entity, _, action, schema) => (
        <ProTableEditableField
          text={text}
          entity={entity}
          action={action}
          schema={schema}
          onSave={updateResource}
        />
      ),
      sorter: (a, b) => {
        if (!isNull(a?.location) && !isNull(b?.location)) {
          return a?.location?.localeCompare(b?.location);
        } else {
          return true;
        }
      },
      sortDirections: ['descend', 'ascend'],
      defaultSortOrder: sort?.field === 'location' ? sort?.order : undefined,
      filters: true,
      valueEnum: locationEnumList,
      filterSearch: true,
    },
    {
      title: 'Onshore/Offshore',
      dataIndex: 'shore',
      valueType: 'select',
      fieldProps: {
        placeholder: 'Onshore/Offshore',
      },
      sorter: (a, b) => a?.shore?.localeCompare(b?.shore),
      sortDirections: ['descend', 'ascend'],
      defaultSortOrder: sort?.field === 'shore' ? sort?.order : undefined,
      formItemProps: {
        rules: [
          {
            required: true,
            whitespace: true,
            message: 'Onshore/Offshore status is required',
          },
        ],
      },
      render: (text, entity, _, action, schema) => (
        <ProTableEditableField
          text={text}
          entity={entity}
          action={action}
          schema={schema}
          onSave={updateResource}
          render={(value: string[]) => {
            const shoreType = SHORE_TYPE?.find((element: any) => value === element.value);
            return <div>{shoreType?.label}</div>;
          }}
          getOptions={async () =>
            SHORE_TYPE?.map((type) => ({
              label: type?.label,
              value: type.value,
            }))
          }
        />
      ),
      filters: true,
      valueEnum: shorTypeEnumList,
      filterSearch: true,
    },
    {
      title: 'Address',
      dataIndex: 'address',
      render: (text, entity, _, action, schema) => (
        <ProTableEditableField
          text={text}
          entity={entity}
          action={action}
          schema={schema}
          onSave={updateResource}
        />
      ),
      sorter: (a, b) => {
        if (!isNull(a?.address) && !isNull(b?.address)) {
          return a?.address?.localeCompare(b?.address);
        } else {
          return true;
        }
      },
      fieldProps: {
        placeholder: 'Address',
      },
      sortDirections: ['descend', 'ascend'],
      defaultSortOrder: sort?.field === 'address' ? sort?.order : undefined,
      filters: true,
      valueEnum: addressEnumList,
      filterSearch: true,
    },
    {
      title: 'Email',
      dataIndex: 'email',
      render: (text, entity, _, action, schema) => (
        <ProTableEditableField
          text={text}
          entity={entity}
          action={action}
          schema={schema}
          onSave={updateResource}
        />
      ),
      sorter: (a, b) => a?.email?.localeCompare(b?.email),
      sortDirections: ['descend', 'ascend'],
      defaultSortOrder: sort?.field === 'email' ? sort?.order : undefined,
      fieldProps: {
        placeholder: 'Email',
      },
      formItemProps: {
        rules: [
          {
            required: true,
            message: 'Email is required',
          },
          {
            type: 'email',
            message: 'Enter valid email',
          },
        ],
      },
      filters: true,
      valueEnum: emailEnumList,
      filterSearch: true,
    },
    {
      title: 'Phone Number',
      dataIndex: 'phoneNo',
      fieldProps: {
        placeholder: 'Phone Number',
      },
      render: (text, entity, _, action, schema) => (
        <ProTableEditableField
          text={text}
          entity={entity}
          action={action}
          schema={schema}
          onSave={updateResource}
        />
      ),
      sorter: (a, b) => a?.phoneNo - b?.phoneNo,
      sortDirections: ['descend', 'ascend'],
      defaultSortOrder: sort?.field === 'phoneNo' ? sort?.order : undefined,
      formItemProps: {
        rules: [
          {
            pattern: regex,
            message: 'Enter valid phone number',
          },
        ],
      },
      filters: true,
      valueEnum: phoneNumberEnumList,
      filterSearch: true,
    },
    {
      title: 'Cost Per Day',
      dataIndex: 'costPerDay',
      valueType: 'money',
      fieldProps: {
        placeholder: 'Cost Per Day',
        style: {
          minWidth: 150,
        },
      },
      sortDirections: ['descend', 'ascend'],
      sorter: (a, b) => a?.costPerDay - b?.costPerDay,
      defaultSortOrder: sort?.field === 'costPerDay' ? sort?.order : undefined,
      formItemProps: {
        rules: [
          {
            pattern: numberRegEx,
            message: 'Value cannot be accepted',
          },
        ],
      },
      render: (text, entity, _, action, schema) => (
        <ProTableEditableField
          text={text}
          entity={entity}
          action={action}
          schema={schema}
          onSave={updateResource}
        />
      ),
      filters: true,
      valueEnum: costPerDayEnumList,
      filterSearch: true,
    },
    {
      title: 'Contract Type',
      dataIndex: 'contractType',
      valueType: 'select',
      fieldProps: {
        placeholder: 'Contract Type',
        style: { minWidth: 180 },
      },
      render: (text, entity, _, action, schema) => (
        <ProTableEditableField
          text={text}
          entity={entity}
          action={action}
          schema={schema}
          getOptions={async () =>
            RESOURCE_CONTRACT_TYPE?.map((contractType) => ({
              label: contractType.label,
              value: contractType.value,
            }))
          }
          onSave={updateResource}
          render={(value: string[]) => {
            const contractType = RESOURCE_CONTRACT_TYPE?.find(
              (element: any) => value === element.value
            );
            if (contractType) {
              return `${contractType?.label}`;
            } else {
              return '-';
            }
          }}
        />
      ),
      filters: true,
      valueEnum: contractTypeEnumList,
      filterSearch: true,
    },
    {
      title: 'Salary',
      dataIndex: 'salary',
      valueType: 'money',
      sortDirections: ['descend', 'ascend'],
      sorter: (a, b) => a?.salary - b?.salary,
      defaultSortOrder: sort?.field === 'salary' ? sort?.order : undefined,
      formItemProps: {
        rules: [
          {
            pattern: numberRegEx,
            message: 'Value cannot be accepted',
          },
        ],
      },
      fieldProps: {
        placeholder: 'Salary',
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
          onSave={updateResource}
        />
      ),
      filters: true,
      valueEnum: salaryEnumList,
      filterSearch: true,
    },
    {
      title: 'Staff Care',
      dataIndex: 'staffCare',
      fieldProps: {
        placeholder: 'Staff Care',
      },
      render: (text, entity, _, action, schema) => (
        <ProTableEditableField
          text={text}
          entity={entity}
          action={action}
          schema={schema}
          onSave={updateResource}
        />
      ),
      formItemProps: {
        rules: [
          {
            max: 50,
            message: 'Staff Care name length must be less than 50',
          },
        ],
      },
      sorter: (a, b) => {
        if (!isNull(a?.staffCare) && !isNull(b?.staffCare)) {
          return a?.staffCare?.localeCompare(b?.staffCare);
        } else {
          return true;
        }
      },
      filters: true,
      valueEnum: staffCareEnumList,
      filterSearch: true,
    },
    {
      title: 'Status',
      hideInTable: resourceFilterType === 'active_resources' ? true : false,
      dataIndex: 'statusOption',
      fieldProps: {
        placeholder: 'Status',
      },
      valueType: 'select',
      sortDirections: ['descend', 'ascend'],
      defaultSortOrder: sort?.field === 'statusOption' ? sort?.order : undefined,
      render: (text, entity, _, action, schema) => (
        <ProTableEditableField
          text={text}
          entity={entity}
          action={action}
          schema={schema}
          getOptions={async () =>
            RESOURCE_STATUS_OPTIONS?.map((status) => ({
              label: status.label,
              value: status.value,
            }))
          }
          onSave={updateResource}
          render={(value: string[]) => {
            const status = RESOURCE_STATUS_OPTIONS?.find(
              (element: any) => value === element.value
            );
            if (status) {
              return `${status?.label}`;
            } else {
              return '-';
            }
          }}
        />
      ),
      sorter: (a, b) => {
        if (!isNull(a?.statusOption) && !isNull(b?.statusOption)) {
          return a?.statusOption?.localeCompare(b?.statusOption);
        } else {
          return true;
        }
      },
      filters: true,
      valueEnum: statusEnumList,
      filterSearch: true,
    },
    {
      title: 'Status Changed Date',
      hideInTable: resourceFilterType === 'active_resources' ? true : false,
      dataIndex: 'statusChangedDate',
      valueType: 'date',
      fieldProps: {
        placeholder: 'Status Changed Date',
      },
      render: (text, entity, _, action, schema) => (
        <ProTableEditableField
          text={text}
          entity={entity}
          action={action}
          schema={schema}
          onSave={updateResource}
        />
      ),
      sorter: (a, b) => {
        let aTimestamp = a?.statusChangedDate ? moment(a?.statusChangedDate).unix() : 0;
        let bTimestamp = b?.statusChangedDate ? moment(b?.statusChangedDate).unix() : 0;
        return aTimestamp - bTimestamp > 0 ? 1 : -1;
      },
      sortDirections: ['descend', 'ascend'],
      defaultSortOrder: sort?.field === 'statusChangedDate' ? sort?.order : undefined,
      filters: true,
      valueEnum: statusChangedDateEnumList,
      filterSearch: true,
    },
    {
      title: 'Comments',
      hideInTable: resourceFilterType === 'active_resources' ? true : false,
      dataIndex: 'comments',
      fieldProps: {
        placeholder: 'Comments',
      },
      valueType: 'text',
      render: (text, entity, _, action, schema) => (
        <ProTableEditableField
          text={text}
          entity={entity}
          action={action}
          schema={schema}
          onSave={updateResource}
        />
      ),
      sorter: (a, b) => {
        if (!isNull(a?.comments) && !isNull(b?.comments)) {
          return a?.comments?.localeCompare(b?.comments);
        } else {
          return true;
        }
      },
      sortDirections: ['descend', 'ascend'],
      defaultSortOrder: sort?.field === 'comments' ? sort?.order : undefined,
    },
    {
      title: 'Actions',
      dataIndex: 'actions',
      fixed: 'right',
      width: 85,
      align: 'center',
      render: (
        values,
        record: {
          key: React.Key;
          isResigned: boolean;
          statusChangedDate: any;
          comments: any;
          isReRecruit: boolean;
          statusOption: any;
        }
      ) =>
        record?.isResigned ? (
          <Space>
            <Tooltip title="Status Changed Note" placement="left">
              <ExclamationCircleOutlined
                className="all-res-resignation-note-icon"
                onClick={() => {
                  let data = {
                    ...record,
                    actionType: 'view',
                  };
                  handleResignResource(data);
                }}
              />
            </Tooltip>
            <Tooltip title="Mark as Active" placement="left">
              <Popconfirm
                placement="topRight"
                title="Are you sure you want to mark this resource as active?"
                okText="Yes"
                cancelText="No"
                onConfirm={() => {
                  const values = {
                    ...record,
                    actionType: 'activated',
                    isResigned: false,
                  };
                  handleResignResource(values);
                }}>
                <PlusCircleOutlined className="all-res-mark-active-icon" />
              </Popconfirm>
            </Tooltip>
            <Tooltip title="Delete" placement="topLeft">
              <Popconfirm
                placement="topRight"
                title="Are you sure you want to delete this resource?"
                okText="Yes"
                cancelText="No"
                onConfirm={() => {
                  const values = {
                    ...record,
                    resourceType: 'resigned',
                  };
                  handleDelete(values);
                }}>
                <DeleteOutlined className="all-res-delete-icon" />
              </Popconfirm>
            </Tooltip>
          </Space>
        ) : (
          <Space className="all-res-action-column">
            <Tooltip title="View Summary">
              <a
                onClick={() => {
                  handleOpenSummaryModal(record);
                }}>
                <EyeOutlined />
              </a>
            </Tooltip>
            <Tooltip title="Change Status" placement="left">
              <Popconfirm
                placement="topRight"
                title="Are you sure you want to change the status of this resource?"
                okText="Yes"
                cancelText="No"
                onConfirm={() => {
                  const values = {
                    ...record,
                    actionType: 'resigned',
                    isResigned: true,
                  };
                  handleResignResource(values);
                }}>
                <MinusCircleOutlined className="all-res-mark-resigned-icon" />
              </Popconfirm>
            </Tooltip>
            <Tooltip title="Delete" placement="topLeft">
              <Popconfirm
                placement="topRight"
                title="Are you sure you want to delete this resource?"
                okText="Yes"
                cancelText="No"
                onConfirm={() => {
                  const values = {
                    ...record,
                    resourceType: 'active',
                  };
                  handleDelete(values);
                }}>
                <DeleteOutlined className="all-res-delete-icon" />
              </Popconfirm>
            </Tooltip>
          </Space>
        ),
    },
  ];

  return (
    <Access
      accessible={access.canViewDashboard} // should be recorrect permission handling
      fallback={<Alert message="Access Denied" banner />}>
      <Layout>
        <Row>
          <Col span={24}>
            <Card
              title="All Resources"
              headStyle={{
                fontSize: '16pt',
              }}
              bordered={false}
              loading={isLoading}
              extra={
                <Space>
                  <Button
                    className="pipeline-export-btn"
                    onClick={() => setIsExport(true)}>
                    <ExportOutlined />
                    Export
                  </Button>
                  <Button type="primary" onClick={showNewModal}>
                    Add Resource
                  </Button>
                </Space>
              }>
              <IntlProvider value={enUSIntl}>
                {!isRefreshing ? (
                  <ProTable<{}>
                    search={false}
                    columns={columns}
                    params={{ searchKeyword, resourceFilterType }}
                    request={request}
                    onRequestError={(err) => {
                      console.log('Error:', err);
                    }}
                    rowClassName={(records: any, index) => {
                      if (
                        records?.contractDaysLeft > 0 &&
                        records?.contractDaysLeft <= 14
                      ) {
                        return 'selected-row-color';
                      } else {
                        if (index % 2 == 0) {
                          return 'even-row-colo';
                        } else {
                          return 'odd-row-color';
                        }
                      }
                    }}
                    rowKey="key"
                    scroll={{ x: 'max-content' }}
                    actionRef={ref}
                    toolBarRender={(action) => [
                      <Select
                        className="all-res-state-selector"
                        options={RESOURCE_TYPE}
                        defaultValue={resourceFilterType}
                        onSelect={(value: string) => {
                          setResourceFilterType(value);
                          fetchResourceList();
                        }}
                      />,
                      <Input.Search
                        className="all-res-search-bar"
                        defaultValue={searchKeyword}
                        onSearch={onSearch}
                        placeholder="Search Resources by Name, Divison, Level, Location, Skills or Staff Care"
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
                      defaultPageSize: pageSize,
                      showSizeChanger: true,
                    }}
                    columnsStateMap={columnsStateMap}
                    onColumnsStateChange={(map) => {
                      updateTablePreference(TABLE_NAME, map);
                      setColumnsStateMap(map);
                    }}
                    onChange={(pagination: any, _, sort: any) => {
                      updateTableConfig(TABLE_NAME, {
                        pageSize: pagination?.pageSize,
                        sort: {
                          field: sort?.field,
                          order: sort?.order,
                        },
                      });
                    }}
                  />
                ) : (
                  <SkeletonTable active loading />
                )}
              </IntlProvider>
            </Card>
          </Col>
        </Row>
        <AllResourceModal
          visible={isOpenNewModal}
          onCancle={handleCancleModal}
          onOk={handleSaveModal}
          handleSubmit={handleSubmit}
          skills={skillList}
          levels={levelList}
          divisions={divisionList}
          resource={currentResource}
          isCreatingOrUpdating={isCreatingOrUpdating}
          dispatch={dispatch}
          employeeType={employeeTypes}
          createNewSkill={handelCreateNewSkill}
        />
      </Layout>
      <ResourceSummaryModal
        isModalVisible={isOpenSummaryModal}
        handleOk={() => setIsOpenSummaryModal(false)}
        handleCancel={() => setIsOpenSummaryModal(false)}
        resource={selectedResource}
        loading={isFetchingCurrentResource}
        onResourceUpdateComplete={onResourceUpdateComplete}
        onLeaveUpdateComplete={fetchLeaves}
      />
      <ResignationNote
        isVisible={openResignationNote}
        onCancle={() => setOpenResignationNote(false)}
        onOk={() => setOpenResignationNote(false)}
        handleSubmit={handleSubmitResignationNote}
        rowData={resignRowData}
      />
      <ReportExportModal
        title={
          resourceFilterType === 'active_resources'
            ? 'Export Active Resources'
            : 'Export Resigned Resources'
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
  );
};

export default connect(
  ({ level, user, skill, division, resource, loading, type }: ConnectState) => {
    return {
      levelList: level.levelList,
      skillList: skill.skillList,
      users: user.users,
      selectedResource: resource.currentResource,
      divisionList: division.divisions.result,
      isCreatingResource: loading.effects['resource/create'],
      isUpdatingResource: loading.effects['resource/update'],
      isFetchingCurrentResource: loading.effects['resource/fetchById'],
      isFetchingResources: loading.effects['resource/fetch'],
      isFetchingDivisions: loading.effects['division/fetchAll'],
      isFetchingLevelList: loading.effects['level/fetchLevelList'],
      employeeTypes: type.empTypeList,
      resources: resource.resources,
    };
  }
)(AllResources);

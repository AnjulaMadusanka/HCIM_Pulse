/* TODO: this should move in to a context provider */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Button,
  Col,
  Divider,
  Empty,
  List,
  Modal,
  Row,
  Space,
  Tag,
  Typography,
  Popconfirm,
  Tooltip,
} from 'antd';
import VirtualList from 'rc-virtual-list';
import moment from 'moment';
import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { connect, Dispatch, Job } from 'umi';
import JobModal from '@/pages/Pipeline/Components/JobModal';
import JobEditModal from './JobEditModal';
import LeaveModal from './LeaveModal';
import { ConnectState } from '@/models/connect';
import { AllResourceModal } from '@/pages/AllResources/components/addResourceModal';
import { isEmpty, isUndefined, pickBy, trim } from 'lodash';
import style from '../style.less';

const { Text, Title } = Typography;

interface IResourceSummaryProps {
  loading?: boolean;
  isModalVisible: boolean;
  handleOk: () => void;
  handleCancel: () => void;
  resource: any;
  dispatch: Dispatch;
  clients: any[];
  resources: any[];
  skills: any[];
  statusList: any[];
  users: any[];
  isUpdatingJob: boolean;
  levels: any[];
  divisions: any[];
  isUpdatingResource: boolean;
  isUpdatingLeave: boolean;
  isCreatingLeave: boolean;
  onResourceUpdateComplete?: any; // call back after resource update complete
  onJobUpdateComplete?: any; // call back after job update complete
  employeeTypes: any[];
  onLeaveUpdateComplete?: any; //callback after leave update complete
  isFetchResourcesList?: boolean;
}

const ResourceSummary: React.FC<IResourceSummaryProps> = (props) => {
  const {
    isModalVisible,
    handleOk,
    handleCancel,
    resource,
    dispatch,
    clients,
    resources,
    skills,
    statusList,
    users,
    isUpdatingJob,
    levels,
    divisions,
    isUpdatingResource,
    isUpdatingLeave,
    isCreatingLeave,
    onResourceUpdateComplete,
    onJobUpdateComplete,
    loading,
    employeeTypes,
    onLeaveUpdateComplete,
    isFetchResourcesList,
  } = props;
  const [isJobModalOpen, setJobModalOpen] = useState(false);
  const [isJobModalEditOpen, setJobEditModalOpen] = useState(false);
  const [isResourceModalOpen, setResourceEditModalOpen] = useState(false);
  const [isLeaveModalOpen, setLeaveModalOpen] = useState(false);
  const [updateAttributes, setUpdateAttibutes] = useState(['RETURN_PERCENTAGE']);
  const [currentJob, setCurrentJob] = useState({});
  const [currentLeave, setCurrentLeave] = useState({});
  const [selectedJob, setSelectedJob] = useState<any>({});

  const JobList =
    resource?.resourceJobs
      ?.map((resourceJob: any) => resourceJob?.job)
      .filter((job: Job) => job?.id) || [];
  const ongoingJobList = JobList.filter(
    (job: any) => job?.startDate < moment().unix() && moment().unix() < job?.endDate
  ).sort((a: any, b: any) => a?.endDate - b?.endDate);

  const findCurrentJob = useCallback(() => {
    setCurrentJob(ongoingJobList[0]);
  }, [resource]);

  useEffect(() => {
    findCurrentJob();
  }, [findCurrentJob]);

  const handleJobUpdate = async (values: any) => {
    let payload: any;
    if (values?.endDate) {
      payload = {
        ...values,
        endDate: values?.endDate ? moment(values.endDate).endOf('day').unix() : null,
        id: currentJob?.id,
      };
    } else if (isUndefined(values?.returnPercentage)) {
      payload = {
        ...values,
        returnPercentage: null,
        id: currentJob?.id,
      };
    } else {
      payload = {
        ...values,
        id: currentJob?.id,
      };
    }
    await dispatch({
      type: 'job/update',
      payload: payload,
      onComplete: async (isSucess: boolean) => {
        if (isSucess) {
          setJobEditModalOpen(false);
          if (onJobUpdateComplete) {
            await onJobUpdateComplete();
          }
        }
      },
    });
  };

  const handleCreateJob = async (values: any, callBack: any) => {
    let payload = {
      ...values,
      startDate: moment(values?.range[0]).startOf('day').unix(),
      endDate: moment(values?.range[1]).endOf('day').unix(),
      interviewDate: values?.interviewDate
        ? moment(values?.interviewDate).startOf('day').unix()
        : null,
      returnPercentage: !isUndefined(values?.returnPercentage)
        ? values?.returnPercentage
        : 100,
      expectedEndDate: values?.expectedEndDate
        ? moment(values?.expectedEndDate).endOf('day').unix()
        : null,
      jobLocation: !isEmpty(values?.jobLocation) ? values?.jobLocation?.trim() : null,
      clientContact: !isEmpty(values?.clientContact)
        ? values?.clientContact?.trim()
        : null,
      comments: !isEmpty(values?.comments) ? values?.comments?.trim() : null,
      monthlyAllocation: values?.monthlyAllocation ? values?.monthlyAllocation : 0,
    };
    let updatedData = {
      ...payload,
      returnPercentage:
        trim(payload?.returnPercentage).length !== 0 ? payload?.returnPercentage : 100,
      grossProfit: payload?.grossProfit ? payload?.grossProfit : null,
      id: values?.jobId,
      remoteWorking: payload?.remoteWorking ? payload?.remoteWorking : null,
    };
    let updatedSkillList: any[] = [];
    skills?.map((skill) => {
      if (updatedData?.skillIds?.includes(skill?.id)) {
        updatedSkillList?.push({ id: skill?.id, name: skill?.skillName });
      }
    });

    const selectedClient = clients?.find(
      (client: any) => values?.clientId === client?.id
    );
    const selectedAccntMgr = users?.find(
      (user: any) => user?.id === values?.accountManagerId
    );
    const newSelectedJob = {
      ...selectedJob,
      ...updatedData,
      skills: updatedSkillList,
      client: selectedClient,
      accountManager: selectedAccntMgr,
    };
    setSelectedJob(newSelectedJob);
    if (!values?.jobId) {
      await dispatch({
        type: 'job/create',
        payload: payload,
        onComplete: (isSuccess: boolean) => {
          if (isSuccess) {
            if (onJobUpdateComplete) {
              onJobUpdateComplete();
            }
            setJobModalOpen(false);
          }
          callBack(isSuccess);
        },
      });
    } else {
      await dispatch({
        type: 'job/update',
        payload: updatedData,
        onComplete: (isSuccess: boolean) => {
          if (isSuccess) {
            if (onJobUpdateComplete) {
              onJobUpdateComplete();
            }
            setJobModalOpen(false);
          }
          callBack(isSuccess);
        },
      });
    }
  };
  const handleCreateNewClient = async (name: string) => {
    const clientData = pickBy({
      clientName: name,
    });
    await dispatch({
      type: 'client/create',
      payload: clientData,
      onComplete: () => {
        fetchClinetList();
      },
    });
  };

  const handleUpdateResource = async (values: any) => {
    const payload = {
      ...values,
      contractStartDate: values?.contractStartDate
        ? moment(values.contractStartDate).unix()
        : null,
      contractEndDate: values?.contractEndDate
        ? moment(values.contractEndDate).unix()
        : null,
      id: resource?.id,
      costPerDay: values?.costPerDay ? values?.costPerDay : 0,
      salary: values?.salary ? values?.salary : null,
      contractType: values?.contractType ? values?.contractType : null,
      name: values?.name?.trim(),
      address: values?.address ? values?.address?.trim() : null,
      location: values?.location ? values?.location?.trim() : null,
      staffCare: values?.staffCare ? values?.staffCare?.trim() : null,
    };
    await dispatch({
      type: 'resource/update',
      payload: payload,
      onComplete: () => {
        // console.log({onResourceUpdateComplete});
        if (onResourceUpdateComplete) {
          onResourceUpdateComplete();
        }
        fetchResourceList();
      },
    });
    await setResourceEditModalOpen(false);
  };

  const handleSaveOrUpdateLeave = async (values: any, callBack: any) => {
    const saveData = {
      ...values,
      startDate: moment(values?.range[0]).startOf('day').unix(),
      endDate: moment(values?.range[1]).endOf('day').unix(),
      resourceId: resource.id,
      description: values?.description?.trim(),
    };
    if (!currentLeave?.id) {
      dispatch({
        type: 'leave/create',
        payload: saveData,
        onComplete: (isComplete: boolean) => {
          if (isComplete) {
            setLeaveModalOpen(false);
            onLeaveUpdateComplete();
            setCurrentLeave({});
          }
          callBack(isComplete);
        },
      });
    } else {
      dispatch({
        type: 'leave/update',
        payload: { ...saveData, id: currentLeave.id },
        onComplete: (isComplete: boolean) => {
          if (isComplete) {
            setLeaveModalOpen(false);
            onLeaveUpdateComplete();
            setCurrentLeave({});
          }
          callBack(isComplete);
        },
      });
    }
  };

  const handleJobEditModalOpen = async (attributes: any) => {
    await setUpdateAttibutes(attributes);
    await setJobEditModalOpen(true);
  };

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
  const fetchEmployeeTypes = useCallback(() => {
    dispatch({
      type: 'type/fetchAll',
      payload: {},
    });
  }, [dispatch]);

  useEffect(() => {
    fetchSkillList();
    fetchClinetList();
    fetchResourceList();
    fetchstatusList();
    fetchUserList();
    fetchLevelList();
    fetchDivisionList();
    fetchEmployeeTypes();
  }, [
    fetchSkillList,
    fetchstatusList,
    fetchClinetList,
    fetchUserList,
    fetchLevelList,
    fetchDivisionList,
    fetchEmployeeTypes,
  ]);

  const handleDeleteLeave = async (id: React.Key) => {
    await dispatch({
      type: 'leave/delete',
      payload: { id },
      onComplete: () => {
        onLeaveUpdateComplete();
      },
    });
    setLeaveModalOpen(false);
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
      },
    });
  };

  const OnGoingJobs = () =>
    useMemo(() => {
      const upcomingJobList = JobList.filter(
        (job: any) => job.startDate > moment().unix()
      ).sort((a: any, b: any) => a?.startDate - b?.startDate);

      return ongoingJobList?.length ? (
        <List size="default" className={style.ongoing_job_list}>
          <Row gutter={[8, 0]}>
            <Col span={24}>
              <VirtualList data={ongoingJobList} height={110} itemHeight={1} itemKey="id">
                {(item) => (
                  <List.Item
                    key={item.id}
                    className={style.list_item}
                    onClick={() => {
                      setSelectedJob(item);
                      setJobModalOpen(true);
                    }}>
                    <Row className={style.ongoing_list_item_row}>
                      <Col span={19} className={style.item_col}>
                        <Text>
                          {moment.unix(item?.endDate + 86400).format('Do MMM YYYY')}
                          {' returns from '}
                          {item?.client?.name} ({item?.accountManager?.name})
                        </Text>
                      </Col>
                      <Col span={5}>
                        <Text className={style.rp_text}>
                          RP {item?.returnPercentage || 0} %
                        </Text>
                      </Col>
                      {!upcomingJobList[0] && (
                        <Row>
                          <Col span={24}>
                            <Text className={style.available_text}>Available</Text>
                          </Col>
                        </Row>
                      )}
                    </Row>
                  </List.Item>
                )}
              </VirtualList>
            </Col>
          </Row>
        </List>
      ) : (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="No Ongoing Jobs"
          imageStyle={{ height: 20 }}
        />
      );
    }, [JobList]);

  const UpcomingJobs = () => {
    const upcomingJobList = JobList.filter(
      (job: any) => job.startDate > moment().unix()
    ).sort((a: any, b: any) => a?.startDate - b?.startDate);

    return upcomingJobList?.length ? (
      <List
        size="default"
        style={{
          color: '#000000',
          border: 'none',
          borderColor: '#4C8D06',
          borderRadius: 3,
          paddingLeft: 5,
          paddingTop: 10,
          backgroundColor: '#F1F3F6',
        }}>
        <Row style={{ height: 'fit-content' }}>
          <Col span={24}>
            <VirtualList data={upcomingJobList} height={110} itemHeight={1} itemKey="id">
              {(item) => (
                <List.Item
                  key={item.id}
                  style={{
                    // border: 'none',
                    padding: '1px',
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                  onClick={() => {
                    setSelectedJob(item);
                    setJobModalOpen(true);
                  }}>
                  <Row
                    style={{
                      height: 'fit-content',
                      border: 'solid',
                      borderWidth: '1px 1px 1px 7px',
                      borderColor: item?.status?.colorCode,
                      borderRadius: 3,
                      paddingLeft: 5,
                      width: 362,
                    }}>
                    <Col
                      span={24}
                      style={{
                        border: 'none',
                        padding: '1px',
                        fontSize: '12px',
                      }}>
                      <Text>
                        {moment.unix(item?.startDate).format('Do MMM YYYY')}{' '}
                        {item?.status?.name} at {item?.client?.name} (
                        {item?.accountManager?.name})
                      </Text>
                    </Col>
                  </Row>
                </List.Item>
              )}
            </VirtualList>
          </Col>
        </Row>
      </List>
    ) : (
      <Empty
        image={Empty.PRESENTED_IMAGE_SIMPLE}
        description="No Upcoming Jobs"
        imageStyle={{ height: 20 }}
      />
    );
  };

  const Leaves = () => {
    return (
      <List size="default">
        <VirtualList
          data={resource?.leaves}
          height={100}
          itemHeight={1}
          itemKey="id"
          // onScroll={onScroll}
        >
          {(item) => (
            <List.Item
              key={item.id}
              actions={[
                <Space>
                  <Tooltip title="Edit">
                    <a key="list-loadmore-edit">
                      <EditOutlined
                        onClick={() => {
                          setLeaveModalOpen(true);
                          setCurrentLeave(item);
                        }}
                      />
                    </a>
                  </Tooltip>
                  <Tooltip title="Delete" placement="topLeft">
                    <Popconfirm
                      placement="topRight"
                      title="Are you sure you want to delete this leave?"
                      okText="Yes"
                      cancelText="No"
                      onConfirm={() => {
                        handleDeleteLeave(item?.id);
                      }}>
                      <DeleteOutlined style={{ color: '#C70039 ' }} />
                    </Popconfirm>
                  </Tooltip>
                </Space>,
              ]}
              style={{
                backgroundColor: '#ebb5f8',
                color: '#000000',
                border: 'none',
                borderRadius: '3px',
                padding: '5px',
                margin: '2px',
              }}>
              <Row>
                <Col span={24}>
                  <Text style={{ fontSize: '12px' }}>
                    {moment.unix(item?.startDate).format('Do MMM YYYY')} -{' '}
                    {moment.unix(item?.endDate).format('Do MMM YYYY')} (
                    {Math.round(item.totalDays)})
                  </Text>
                </Col>
              </Row>
            </List.Item>
          )}
        </VirtualList>
      </List>
    );
  };

  return (
    <>
      {!loading && (
        <Modal
          title="Summary"
          footer={false}
          visible={isModalVisible}
          onOk={handleOk}
          onCancel={handleCancel}
          width={1200}
          destroyOnClose
          closable>
          <Row gutter={[{ xs: 8, sm: 8, md: 16, lg: 24, xl: 32 }, 16]}>
            {/* sumary section */}
            <Col span={24} xs={24} sm={24} md={16} lg={16} xl={16}>
              <Row gutter={[10, 10]}>
                {/* header section */}
                <Col span={24} xs={24} sm={24} md={24} lg={24} xl={24}>
                  <Title level={5}>
                    {resource?.name} ({resource?.level?.name})
                  </Title>
                  <Row>
                    {resource?.resourceSkills
                      ? resource?.resourceSkills.map((element: any) => (
                          <Tag>{element?.skill?.name}</Tag>
                        ))
                      : ''}
                  </Row>
                </Col>
                <Divider />
                <Row gutter={[16, 16]} style={{ minWidth: '781px' }}>
                  {/* ongoing section */}
                  <Col title="Ongoing" span={12} xs={24} sm={24} md={12} lg={12} xl={12}>
                    <Title type="secondary" level={5}>
                      Ongoing
                    </Title>
                    <OnGoingJobs />
                  </Col>
                  {/* upcoming section */}
                  <Col title="Upcoming" span={12} xs={24} sm={24} md={12} lg={12} xl={12}>
                    <Title type="secondary" level={5}>
                      Upcoming
                    </Title>
                    <UpcomingJobs />
                  </Col>
                </Row>
                {/* leave section */}
                {resource?.leaves?.length ? (
                  <Col title="Leave" span={12} xs={24} sm={24} md={12} lg={12} xl={12}>
                    <Title type="secondary" level={5}>
                      Leave
                    </Title>
                    <Leaves />
                  </Col>
                ) : (
                  <></>
                )}
              </Row>
            </Col>
            {/* Button section */}
            <Col span={24} xs={24} sm={24} md={8} lg={8} xl={8}>
              <Row gutter={[0, 10]}>
                <Button
                  type="default"
                  size="large"
                  block
                  onClick={() => {
                    setSelectedJob({});
                    setJobModalOpen(true);
                  }}>
                  <Text style={{ fontSize: 15 }}>Assign Job</Text>
                </Button>
                <Button
                  type="default"
                  size="large"
                  block
                  disabled={!ongoingJobList?.length}
                  onClick={() => handleJobEditModalOpen(['RETURN_DATE'])}>
                  <Text style={{ fontSize: 15 }}>Edit Return Date</Text>
                </Button>
                <Button
                  type="default"
                  size="large"
                  block
                  disabled={!ongoingJobList?.length}
                  onClick={() => handleJobEditModalOpen(['RETURN_PERCENTAGE'])}>
                  <Text style={{ fontSize: 15 }}>Edit Return Percentage</Text>
                </Button>
                <Button
                  type="default"
                  size="large"
                  block
                  onClick={() => setLeaveModalOpen(true)}>
                  <Text style={{ fontSize: 15 }}>Add Leave</Text>
                </Button>
                <Button
                  type="default"
                  size="large"
                  block
                  onClick={() => setResourceEditModalOpen(true)}>
                  <Text style={{ fontSize: 15 }}>Edit Resource</Text>
                </Button>
              </Row>
            </Col>
          </Row>
        </Modal>
      )}
      {!(isFetchResourcesList || loading) && (
        <JobModal
          visible={isJobModalOpen}
          onOk={() => {
            setJobModalOpen(false);
            setSelectedJob({});
          }}
          onCancel={() => {
            setJobModalOpen(false);
            setSelectedJob({});
          }}
          job={{ resourceId: resource?.id, currentJob: selectedJob }}
          handleSubmit={handleCreateJob}
          dispatch={dispatch}
          isCreatingOrUpdating={isUpdatingJob}
          clients={clients}
          resources={resources}
          skills={skills}
          statusList={statusList}
          users={users}
          isCurrentResource={true}
          createNewClient={handleCreateNewClient}
        />
      )}
      <JobEditModal
        visible={isJobModalEditOpen}
        attributes={updateAttributes}
        onOk={() => {
          setJobEditModalOpen(false);
        }}
        onCancel={() => {
          setJobEditModalOpen(false);
        }}
        job={currentJob}
        handleSubmit={handleJobUpdate}
        dispatch={dispatch}
        isUpdating={isUpdatingJob}
      />
      <AllResourceModal
        dispatch={dispatch}
        visible={isResourceModalOpen}
        onCancle={() => {
          setResourceEditModalOpen(false);
        }}
        onOk={() => {
          setResourceEditModalOpen(false);
        }}
        handleSubmit={handleUpdateResource}
        skills={skills}
        levels={levels}
        divisions={divisions}
        resource={resource}
        isCreatingOrUpdating={isUpdatingResource}
        employeeType={employeeTypes}
        createNewSkill={handelCreateNewSkill}
      />
      <LeaveModal
        visible={isLeaveModalOpen}
        onCancel={() => {
          setLeaveModalOpen(false);
          setCurrentLeave({});
        }}
        onOk={() => {
          setLeaveModalOpen(false);
          setCurrentLeave({});
        }}
        handleSubmit={handleSaveOrUpdateLeave}
        leave={currentLeave}
        dispatch={dispatch}
        isCreatingOrUpdating={isUpdatingLeave || isCreatingLeave}
      />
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
    level,
    status,
    user,
    loading,
    type,
  }: ConnectState) => {
    return {
      // jobs: job.jobs,
      clients: client.clients,
      resources: resource.resources,
      users: user.users,
      skills: skill.skillList,
      statusList: status.statusList?.result,
      levels: level.levelList,
      skils: skill.skillList,
      divisions: division.divisions.result,
      isUpdatingResource: loading.effects['resources/update'],
      isUpdatingLeave: loading.effects['resources/update'],
      isCreatingLeave: loading.effects['resources/create'],
      isUpdatingJob: loading.effects['job/update'],
      employeeTypes: type.empTypeList,
      isFetchResourcesList: loading.effects['resource/fetch'],
    };
  }
)(ResourceSummary);

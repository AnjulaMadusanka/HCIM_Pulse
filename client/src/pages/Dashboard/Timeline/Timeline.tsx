import React, { useCallback, useEffect, useState } from 'react';
import { Affix, Alert, Col, Input, Layout, Row, Tooltip, Typography } from 'antd';
import {
  useAccess,
  Access,
  connect,
  Dispatch,
  ConnectProps,
  Leave,
  resourceTimelineData,
} from 'umi';
import Timeline, {
  TimelineHeaders,
  SidebarHeader,
  DateHeader,
  TimelineGroupBase,
} from 'react-calendar-timeline';
import 'react-calendar-timeline/lib/Timeline.css';
import moment from 'moment';
import SkeletonTable from '@/components/Skeleton/Table';
import ResourceSummaryModal from '../../ReturningAvailable/ResourceSummaryModal';

import type { ConnectState } from '@/models/connect';
import JobModal from '@/pages/Pipeline/Components/JobModal';
import { isEmpty, pickBy, trim } from 'lodash';
import './style.less';
import { getSession } from '@/session/auth';

moment.locale('en');
const { Text } = Typography;

type TimelineProps = {
  dispatch: Dispatch;
  isFetchingTimelineData?: boolean;
  resourceTimelineData: resourceTimelineData;
  isFetchingCurrentResource: boolean;
  selectedResource: any;
  isFetchResourcesList?: boolean;
  isUpdatingJob: boolean;
  clients: any[];
  resourceList: any[];
  users: any[];
  skills: any[];
  statusList: any[];
  currentJob: any;
  isFetchCurrentJob: boolean;
} & ConnectProps;

const ResourceTimeline: React.FC<TimelineProps> = (props) => {
  const {
    dispatch,
    isFetchingTimelineData,
    resourceTimelineData,
    isFetchingCurrentResource,
    selectedResource,
    isFetchResourcesList,
    isUpdatingJob,
    clients,
    resourceList,
    users,
    skills,
    statusList,
    currentJob,
    isFetchCurrentJob,
  } = props;

  const keys = {
    groupIdKey: 'id',
    groupTitleKey: 'title',
    groupRightTitleKey: 'rightTitle',
    itemIdKey: 'id',
    itemTitleKey: 'title',
    itemDivTitleKey: 'title',
    itemGroupKey: 'group',
    itemTimeStartKey: 'startTime',
    itemTimeEndKey: 'endTime',
    groupLabelKey: 'title',
  };

  const access = useAccess();

  const [keyword, setKeyword] = useState<string>('');
  const [groupList, setGroupList] = useState<Array<any>>([]);
  const [timelineData, setTimelineData] = useState<Array<any>>([]);
  const [isOpenSummaryModal, setIsOpenSummaryModal] = useState<boolean>(false);
  const [isJobModalOpen, setJobModalOpen] = useState<boolean>(false);
  const [selectedJob, setSelectedJob] = useState({});
  const { companyTimezone } = getSession();

  const processTimelineData = useCallback(async () => {
    const { resources, leaves, jobs } = resourceTimelineData;

    let leaveList: any = [];
    let jobList: any = [];

    const resourceList: TimelineGroupBase[] =
      resources?.map((resource: any) => {
        return {
          id: resource.id,
          title: (
            <div
              className="resource-title-container"
              onClick={() => {
                handleOpenSummaryModal(resource);
              }}>
              <Tooltip title={resource?.name}>{resource?.name}</Tooltip>
            </div>
          ),
          division: resource?.division?.name,
          level: resource?.level?.name,
        };
      }) || [];

    if (leaves?.length) {
      leaveList = leaves?.map((leave: Leave) => {
        return {
          id: leave.id,
          group: leave.resourceId,
          title: 'leave',
          startTime: moment.unix(leave.startDate),
          endTime: moment.unix(leave.endDate),
          bgColor: '#D416CE',
          selectedBgColor: '#D416CE',
          color: '#ffff',
          clientName: '',
        };
      });
    }
    if (jobs?.length) {
      jobList = jobs?.map((job: any) => {
        return {
          id: job?.id,
          group: job?.jobResource?.resourceId,
          title: job?.status?.name,
          startTime: moment.unix(job?.startDate),
          endTime: moment.unix(job?.endDate),
          bgColor: job?.status?.colorCode,
          selectedBgColor: job?.status?.colorCode,
          color: '#ffff',
          clientName: job?.client?.name || '',
        };
      });
    }

    setGroupList(resourceList);
    setTimelineData([...jobList, ...leaveList]);
  }, [resourceTimelineData]);
  const loading = isFetchResourcesList || isFetchCurrentJob;

  useEffect(() => {
    setSelectedJob(currentJob);
  }, [currentJob]);
  const fetchTimeline = useCallback(
    async (searchKeyword) => {
      dispatch({
        type: 'report/fetchResourceTimelineData',
        payload: {
          keywords: searchKeyword,
        },
      });
    },
    [dispatch]
  );

  const handleSearch = (searchKeyword: string) => {
    setTimeout(() => {
      setKeyword(searchKeyword);
    }, 1000);
    fetchTimeline(searchKeyword);
  };

  useEffect(() => {
    fetchTimeline(keyword);
  }, [fetchTimeline]);

  useEffect(() => {
    processTimelineData();
  }, [processTimelineData]);

  const onResourceUpdateComplete = () => {
    fetchTimeline('');
  };

  const onJobUpdateComplete = () => {
    fetchTimeline('');
  };

  const onLeveUpdateComplete = () => {
    fetchTimeline('');
    fetchLeaves();
  }
  const handleOpenSummaryModal = async (records: any) => {
    const id = records.id;
    if (id) {
      dispatch({
        type: 'resource/fetchById',
        id: id,
        payload: {},
      });
      setIsOpenSummaryModal(true);
    }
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

  useEffect(() => {
    fetchSkillList();
    fetchClinetList();
    fetchResourceList();
    fetchstatusList();
    fetchUserList();
  }, [
    fetchSkillList,
    fetchstatusList,
    fetchClinetList,
    fetchUserList,
    fetchResourceList,
  ]);

  const processUpdatedData = (values: any) => {
    let updatedSkillList: any[] = [];
    skills?.map((skill) => {
      if (values?.skillIds?.includes(skill?.id)) {
        updatedSkillList?.push({ id: skill?.id, name: skill?.skillName });
      }
    });
    const updatedData = {
      ...values,
      accountManager: users?.find((user: any) => user?.id === values?.accountManagerId),
      client: clients?.find((client: any) => client?.id === values?.clientId),
      skills: updatedSkillList,
    };
    return updatedData;
  };

  const handleCreateJob = async (values: any, callBack: any) => {
    let payload = {
      ...values,
      id: values?.jobId,
      startDate: moment(values?.range[0]).startOf('day').unix(),
      endDate: moment(values?.range[1]).endOf('day').unix(),
      expectedEndDate: values?.expectedEndDate
        ? moment(values?.expectedEndDate).endOf('day').unix()
        : null,
      interviewDate: values?.interviewDate
        ? moment(values?.interviewDate).startOf('day').unix()
        : null,
      returnPercentage: trim(values?.returnPercentage).length !== 0
        ? values?.returnPercentage
        : 100,
      grossProfit: values?.grossProfit ? values?.grossProfit : null,
      remoteWorking: values?.remoteWorking ? values?.remoteWorking : null,
      jobLocation: !isEmpty(values?.jobLocation) ? values?.jobLocation : null,
      monthlyAllocation: values?.monthlyAllocation ? values?.monthlyAllocation : 0,
    };
    const updatedData = { ...selectedJob, ...processUpdatedData(payload) };
    setSelectedJob(updatedData);
    await dispatch({
      type: 'job/update',
      payload: payload,
      onComplete: (isSuccess: boolean) => {
        if (isSuccess) {
          onJobUpdateComplete();
          setJobModalOpen(false);
          setSelectedJob({});
        }
        callBack(isSuccess);
      },
    });
  };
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

  const handleOpenJobModal = (jobId: string, resourceId: string) => {
    dispatch({
      type: 'job/fetchById',
      id: jobId,
      payload: {},
    });
    setJobModalOpen(true);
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
  const groupRenderer = ({ group }: any) => {
    //Sidebar content rows
    return (
      <Row style={{ fontSize: 12 }}>
        <Col span={8}>
          <Text>{group?.title}</Text>
        </Col>
        <Col span={8}>
          <Text
            ellipsis={{
              tooltip: true,
            }}>
            {group?.division}
          </Text>
        </Col>
        <Col span={8}>
          <Text
            ellipsis={{
              tooltip: true,
            }}>
            {group?.level}
          </Text>
        </Col>
      </Row>
    );
  };

  const itemRenderer = ({
    item,
    timelineContext,
    itemContext,
    getItemProps,
    getResizeProps,
  }: any) => {
    const { left: leftResizeProps, right: rightResizeProps } = getResizeProps();
    const backgroundColor = itemContext.selected ? item.selectedBgColor : item.bgColor;
    const borderColor = itemContext.resizing ? 'red' : item.bgColor;
    return (
      <div
        {...getItemProps({
          style: {
            backgroundColor,
            color: item.color,
            borderColor,
            borderStyle: 'solid',
            borderWidth: 1,
            borderRadius: 4,
            borderLeftWidth: itemContext.selected ? 0 : 1,
            borderRightWidth: itemContext.selected ? 0 : 1,
          },
        })}
        onClick={() => {
          if (item?.title !== 'leave') {
            handleOpenJobModal(item?.id, item?.group);
          }
        }}>
        {itemContext.useResizeHandle ? <div {...leftResizeProps} /> : null}
        <Tooltip title={item.clientName} autoAdjustOverflow={true}>
          <div
            style={{
              height: itemContext.dimensions.height,
              overflow: 'hidden',
              paddingLeft: 3,
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}>
            {itemContext.title}
          </div>
        </Tooltip>
        {itemContext.useResizeHandle ? <div {...rightResizeProps} /> : null}
      </div>
    );
  };

  return (
    <Layout>
      <Access
        accessible={access.canViewDashboard}
        fallback={<Alert message="Access denied" banner />}>
        <Row>
          <Col span={24} className="timeline-search-bar-col">
            <Affix offsetTop={46}>
              <Row className="timeline-search-bar">
                <Input.Search
                  placeholder="Search Resources by Resource Name, Division, Level, Client Name, Rate, Location"
                  defaultValue={keyword}
                  onSearch={(value) => {
                    handleSearch(value);
                  }}
                  onChange={(e) => {
                    handleSearch(e?.target.value ? e?.target.value : '');
                  }}
                />
              </Row>
            </Affix>
          </Col>
          <Col span={24} className="timeline-container">
            {!isFetchingTimelineData ? (
              <Timeline
                groups={groupList}
                items={timelineData}
                keys={keys}
                itemTouchSendsClick={false}
                stackItems={true}
                selected={[]}
                groupRenderer={groupRenderer}
                itemRenderer={itemRenderer}
                defaultTimeStart={moment().startOf('year').toDate()}
                defaultTimeEnd={moment().startOf('year').add(1, 'year').toDate()}
                sidebarWidth={400}
                canMove={false}
                canResize={false}>
                <TimelineHeaders
                  className="sticky"
                  style={{
                    backgroundColor: '#2d3446',
                    top: 120,
                    zIndex: 95,
                    position: 'sticky',
                  }}>
                  <SidebarHeader>
                    {({ getRootProps }) => {
                      return (
                        <div {...getRootProps()}>
                          <Row gutter={[1, 1]} className="timeline-side-bar-header">
                            <Col span={8}>Resource Name</Col>
                            <Col span={8}>Division</Col>
                            <Col span={8}>Level</Col>
                          </Row>
                        </div>
                      );
                    }}
                  </SidebarHeader>
                  <DateHeader unit="primaryHeader" />
                  <DateHeader />
                </TimelineHeaders>
              </Timeline>
            ) : (
              <SkeletonTable loading />
            )}
          </Col>
        </Row>
        <ResourceSummaryModal
          isModalVisible={isOpenSummaryModal}
          handleOk={() => setIsOpenSummaryModal(false)}
          handleCancel={() => setIsOpenSummaryModal(false)}
          resource={selectedResource}
          loading={isFetchingCurrentResource}
          onResourceUpdateComplete={onResourceUpdateComplete}
          onJobUpdateComplete={onJobUpdateComplete}
          onLeaveUpdateComplete={onLeveUpdateComplete}
        />
        {!loading && (
          <JobModal
            visible={isJobModalOpen}
            onOk={() => {
              setJobModalOpen(false);
            }}
            onCancel={() => {
              setJobModalOpen(false);
              setSelectedJob({});
            }}
            job={{ resourceId: currentJob?.resources?.id, currentJob: selectedJob }}
            handleSubmit={handleCreateJob}
            dispatch={dispatch}
            isCreatingOrUpdating={isUpdatingJob}
            clients={clients}
            resources={resourceList}
            skills={skills}
            statusList={statusList}
            users={users}
            isCurrentResource={true}
            createNewClient={handleCreateNewClient}
          />
        )}
      </Access>
    </Layout>
  );
};
export default connect(
  ({ loading, report, resource, client, user, skill, status, job }: ConnectState) => {
    return {
      isFetchingTimelineData: loading.effects['report/fetchResourceTimelineData'],
      resourceTimelineData: report.resourceTimelineData,
      isFetchingCurrentResource: loading.effects['resource/fetchById'],
      selectedResource: resource.currentResource,
      isFetchResourcesList: loading.effects['resource/fetch'],
      isUpdatingJob: loading.effects['job/update'],
      clients: client.clients,
      resourceList: resource.resources,
      users: user.users,
      skills: skill.skillList,
      statusList: status.statusList?.result,
      currentJob: job?.currentJob,
      isFetchCurrentJob: loading.effects['job/fetchById'],
    };
  }
)(ResourceTimeline);

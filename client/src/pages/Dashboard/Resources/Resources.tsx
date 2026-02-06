import React, { useCallback, useEffect, useState } from 'react';
import type { ConnectState } from '@/models/connect';
import { Alert, Col, Layout, Row, Empty, Card, Spin, Space } from 'antd';
import { useAccess, Access, connect, Dispatch, ConnectProps, Resource } from 'umi';
import { Utilization } from './components/Utilization';
import { AvailableResourcesGraphs } from './components/AvailableResourcesGraphs';
import moment from 'moment';
import { isEmpty } from 'lodash';
import ResourceSummaryModal from '@/pages/ReturningAvailable/ResourceSummaryModal';
import { ResourceInTwoMonths } from './components/AvailableResources';
import "./index.less";
import { getSession } from '@/session/auth';

type ReportProps = {
  dispatch: Dispatch;
  loading?: boolean;
  utilizationData: any[];
  availableResourceSkills: any[];
  availableDivisionResources: any[];
  availableLevelResources: any[];
  availableFutureResources: {
    nextMonthAvailableResources: any;
    nextTwoMonthReturnResources: any;
  };
  statusList: any;
  resourceJobData: any;
  isFetchingUtilization: boolean;
  isFetchingLevelRes: boolean;
  isFetchingFutureAva: boolean;
  isFetchingDivisionAvai: boolean;
  isFetchingSkillAvail: boolean;
  selectedResource: Resource;
  isFetchingCurrentResource: boolean;
} & ConnectProps;

const Resources: React.FC<ReportProps> = (props) => {
  const {
    dispatch,
    utilizationData,
    availableResourceSkills,
    availableDivisionResources,
    availableLevelResources,
    availableFutureResources,
    statusList,
    resourceJobData,
    isFetchingUtilization,
    isFetchingLevelRes,
    isFetchingFutureAva,
    isFetchingDivisionAvai,
    isFetchingSkillAvail,
    selectedResource,
    isFetchingCurrentResource,
  } = props;

  const access = useAccess();
  const [nextMonthAvailableResoure, setNextMonthAvailableResource] = useState<Array<any>>(
    []
  );
  const [nextTwoMonthAvailableResource, setNextTWoMonthAvaialbleResource] = useState<
    Array<any>
  >([]);

  const [isSummaryModalOpen, setSummaryModalOpen] = useState(false);
  const [resourceParams, setResourceParams] = useState({ type: '', id: '' });
  const [complete, setComplete] = useState<boolean>(false);
  const { companyTimezone } = getSession();

  const getUtlizationData = useCallback(async () => {
    await dispatch({
      type: 'report/fetchUtilizationData',
      payload: {},
    });
  }, [dispatch]);

  const fetchAvailableResourceSkills = useCallback(async () => {
    await dispatch({
      type: 'report/fetchAvailableResourceSkills',
      payload: {
        date: moment().unix(),
      },
    });
  }, [dispatch]);

  const fetchAvailableDivisionResources = useCallback(async () => {
    await dispatch({
      type: 'report/fetchAvailableDivisonResources',
      payload: {
        date: moment().unix(),
        type: "available"
      },
    });
  }, [dispatch]);

  const fetchAvailableLevelsResources = useCallback(async () => {
    await dispatch({
      type: 'report/fetchAvailableLevelResources',
      payload: {
        date: moment().unix(),
      },
    });
  }, [dispatch]);

  const fetchAvailableFutureResources = useCallback(async () => {
    await dispatch({
      type: 'report/fetchAvailableFutureResources',
      payload: {
        date: moment().unix(),
      },
    });
  }, [dispatch]);

  const fetchStatusList = useCallback(async () => {
    await dispatch({
      type: 'status/fetch',
      payload: {},
    });
  }, [dispatch]);

  const getResourceData = useCallback(
    async (type: string, id: string, callBack: any) => {
      await setResourceParams({ type, id });
      await dispatch({
        type: 'report/fetchResJobData',
        payload: {
          type: type,
          id: id,
          date: moment.utc().startOf('day').unix(),
        },
        onComplete: (isComplete: boolean) => {
          callBack(isComplete);
        },
      });
    },
    [dispatch]
  );

  const handleOpenSummaryModal = async (id: string) => {
    if (id) {
      dispatch({
        type: 'resource/fetchById',
        id: id,
        payload: {},
      });
      setSummaryModalOpen(true);
    }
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
  const onResourceUpdateComplete = () => {
    getUtlizationData();
    fetchAvailableResourceSkills();
    fetchAvailableDivisionResources();
    fetchAvailableLevelsResources();
    fetchAvailableFutureResources();
    if (resourceParams?.id && resourceParams?.type) {
      getResourceData(resourceParams?.type, resourceParams?.id, (isComplete: boolean) => {
        setComplete(isComplete);
      });
    }
  };

  const onJobUpdateComplete = () => {
    getUtlizationData();
    fetchAvailableResourceSkills();
    fetchAvailableDivisionResources();
    fetchAvailableLevelsResources();
    fetchAvailableFutureResources();
    if (resourceParams?.id && resourceParams?.type) {
      getResourceData(resourceParams?.type, resourceParams?.id, (isComplete: boolean) => {
        setComplete(isComplete);
      });
    }
  };

  useEffect(() => {
    getUtlizationData();
    fetchAvailableResourceSkills();
    fetchAvailableDivisionResources();
    fetchAvailableLevelsResources();
    fetchAvailableFutureResources();
    fetchStatusList();
  }, [
    getUtlizationData,
    fetchAvailableResourceSkills,
    fetchAvailableDivisionResources,
    fetchAvailableLevelsResources,
    fetchAvailableFutureResources,
    fetchStatusList,
  ]);
  useEffect(() => {
    setNextMonthAvailableResource(availableFutureResources.nextMonthAvailableResources);
    setNextTWoMonthAvaialbleResource(
      availableFutureResources.nextTwoMonthReturnResources
    );
  }, [availableFutureResources]);

  return (
    <Layout>
      <Access
        accessible={access.canViewDashboard}
        fallback={<Alert message="Access denied" banner />}>
        <Row gutter={[16, 16]}>
          <Col span={24}>
            <Row gutter={[16, 0]}>
              <Col span={14}>
                {isFetchingUtilization ? (
                  <Card title="Utilization" className='spin-container'>
                    <Space className='sub-spin-container'>
                      <Spin size="large" />
                    </Space>
                  </Card>
                ) : isEmpty(utilizationData) ? (
                  <Card title="Utilization" className='empty-icon-container'>
                    <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
                  </Card>
                ) : (
                  <Utilization divisionList={utilizationData} />
                )}
              </Col>
              <Col span={10}>
                <ResourceInTwoMonths
                  availableNextTwoMonthResData={
                    nextTwoMonthAvailableResource ? nextTwoMonthAvailableResource : []
                  }
                  statusList={statusList}
                  isLoading={isFetchingLevelRes}
                  handleOpenSummaryModal={handleOpenSummaryModal}
                />
              </Col>
            </Row>
            <AvailableResourcesGraphs
              divisionResourcesData={availableDivisionResources}
              levelResurceData={availableLevelResources ? availableLevelResources : []}
              availableNextMonthResData={nextMonthAvailableResoure}
              getResData={getResourceData}
              resourceJobData={resourceJobData ? resourceJobData : []}
              isFetchingAvailableResource={isFetchingLevelRes}
              isFetchingDivisionResource={isFetchingDivisionAvai}
              isFetchingResReturnNextMonth={isFetchingFutureAva}
              handleOpenSummaryModal={handleOpenSummaryModal}
              isCompelete={complete}
              availableResourceSkills={availableResourceSkills}
              isFetchingSkills={isFetchingSkillAvail}
            />
          </Col>
        </Row>
        <ResourceSummaryModal
          isModalVisible={isSummaryModalOpen}
          handleOk={() => setSummaryModalOpen(false)}
          handleCancel={() => setSummaryModalOpen(false)}
          resource={selectedResource}
          onResourceUpdateComplete={onResourceUpdateComplete}
          onJobUpdateComplete={onJobUpdateComplete}
          loading={isFetchingCurrentResource}
          onLeaveUpdateComplete={fetchLeaves}
        />
      </Access>
    </Layout>
  );
};
export default connect(({ report, status, loading, resource }: ConnectState) => {
  return {
    utilizationData: report.utlizationData,
    availableResourceSkills: report.availableSkills,
    availableDivisionResources: report.availableDivisionResources,
    availableLevelResources: report.availableLevelResources,
    availableFutureResources: report.avialbleFutreResources,
    statusList: status.statusList,
    resourceJobData: report.resJobData,
    selectedResource: resource.currentResource,
    isFetchingUtilization: loading.effects['report/fetchUtilizationData'],
    isFetchingLevelRes: loading.effects['report/fetchAvailableLevelResources'],
    isFetchingFutureAva: loading.effects['report/fetchAvailableFutureResources'],
    isFetchingDivisionAvai: loading.effects['report/fetchAvailableDivisonResources'],
    isFetchingSkillAvail: loading.effects['report/fetchAvailableResourceSkills'],
    isFetchingCurrentResource: loading.effects['resource/fetchById'],
  };
})(Resources);

/* TODO need to fix types and seperate css files */

import React, { useCallback, useEffect, useState } from 'react';
import { Row, Col, Alert, Space, Spin } from 'antd';
import { connect, Job } from 'umi';
import { useAccess, Access } from 'umi';

import type { ConnectState } from '@/models/connect';
import type { Dispatch, ConnectProps } from 'umi';
import AvilableResources from './Components/AvilableResources';
import Leave from './Components/Leave';
import Calendar from './Components/Calendar';
import CalenderDayView from './Components/CalenderDayView';
import ResourceSummaryModal from './ResourceSummaryModal';
import moment from 'moment-timezone';
import SkeletonTable from '@/components/Skeleton/Table';
import { getSession } from '@/session/auth';
import { uniqBy } from 'lodash';
import './style.less';

type ReturningAvailableProps = {
  dispatch: Dispatch;
  companyHolidays: any[];
  publicHolidays: any[];
  resources: any[];
  resourceReturnSummary: any[];
  availableResources: any[];
  isFetchingCurrentResource: boolean;
  // isFetchingCurrentJob: boolean;
  isFetchingPublicHolidays: boolean;
  isFetchingReturnSummary: boolean;
  isFetchingResourceLeaves: boolean;
  currentResource: any;
  currentJob: Job;
  leaves: any;
  statusList: any[];
  company: any;
  isGettingCompanyConfig: boolean;
} & ConnectProps;

const ReturningAvailable: React.FC<ReturningAvailableProps> = (props) => {
  const {
    isFetchingPublicHolidays,
    isFetchingReturnSummary,
    dispatch,
    companyHolidays,
    publicHolidays,
    resourceReturnSummary,
    availableResources,
    isFetchingCurrentResource,
    // isFetchingCurrentJob,
    isFetchingResourceLeaves,
    currentResource,
    leaves,
    statusList,
    company,
    isGettingCompanyConfig,
  } = props;
  const access = useAccess();
  const [isSummaryModalOpen, setSummaryModalOpen] = useState(false);
  const [isDayViewExpand, setDayViewExpand] = useState(false);
  const [selectedSlotDate, setSelectedSlotDate] = useState();
  const [selectedYear, setSelectedYear] = useState<number>(moment().year());
  const [slotEvent, setSlotEvent] = useState<any>();
  const [filterResources, setFilterResources] = useState<any>([]);
  const { companyTimezone } = getSession();

  const fetchResourceReturnSummary = useCallback(() => {
    dispatch({
      type: 'resource/fetchResourceReturnSummary',
      payload: {
        // from: moment().add(-1, 'months').startOf('months').unix(),
        // to: moment().add(1, 'months').endOf('months').unix(),
      },
    });
  }, [dispatch]);

  const fetchAvailableResources = useCallback(() => {
    dispatch({
      type: 'resource/fetchAvailableResources',
      payload: {
        from: moment().tz(companyTimezone).startOf('days').unix(),
        to: moment().tz(companyTimezone).add(60, 'days').unix(),
      },
    });
  }, [dispatch]);

  const fetchCompanyHolidayList = useCallback(async () => {
    await dispatch({
      type: 'holiday/fetch',
      payload: {},
    });
  }, [dispatch]);

  const fetchPublicHolidayList = useCallback(async () => {
    await dispatch({
      type: 'holiday/fetchPublicHolidays',
      payload: {
        year: selectedYear,
      },
    });
  }, [dispatch, selectedYear]);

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

  const fetchStatusList = useCallback(async () => {
    await dispatch({
      type: 'status/fetch',
      payload: {},
    });
  }, [dispatch]);

  const fetchCompanyConfigs = useCallback(async () => {
    await dispatch({
      type: 'company/fetch',
      payload: {},
    });
  }, [dispatch]);

  useEffect(() => {
    let resourceList: any[] = [];
    resourceReturnSummary?.map((resource: any) => {
      resource?.jobs.filter((job: any) => {
        slotEvent?.map((event: any) => {
          if (
            moment.unix(job?.endDate).format('YYYY/MM/DD') ===
            moment(event?.slotEndDate).format('YYYY/MM/DD')
          ) {
            resourceList.push(resource);
          }
        });
      });
    });

    setFilterResources(uniqBy(resourceList, 'id'));
  }, [selectedSlotDate, resourceReturnSummary, slotEvent]);

  useEffect(() => {
    fetchResourceReturnSummary();
  }, [fetchResourceReturnSummary]);

  useEffect(() => {
    fetchAvailableResources();
  }, [fetchAvailableResources]);

  useEffect(() => {
    fetchCompanyHolidayList();
  }, [fetchCompanyHolidayList]);

  useEffect(() => {
    fetchPublicHolidayList();
  }, [fetchPublicHolidayList]);

  useEffect(() => {
    fetchLeaves();
  }, [fetchLeaves]);

  useEffect(() => {
    fetchStatusList();
  }, [fetchStatusList]);

  useEffect(() => {
    fetchCompanyConfigs();
  }, [fetchCompanyConfigs]);

  const handleSummayModalOpen = useCallback((resourceId: string) => {
    if (resourceId) {
      dispatch({
        type: 'resource/fetchById',
        id: resourceId,
        payload: {},
      });
      setSummaryModalOpen(true);
    }
  }, []);

  const handleSelectDaySolt = (slotDate: any, slotEvents: any) => {
    setDayViewExpand(true);
    setSelectedSlotDate(slotDate);
    setSlotEvent(slotEvents);
    window.scroll(0, 0);
  };

  return (
    <>
      <Access
        accessible={access.canViewReturningAvailable}
        fallback={<Alert message="Access Denied" banner />}>
        <Row gutter={[5, 0]}>
          <Col span={6}>
            {!isFetchingReturnSummary ? (
              <AvilableResources
                availableResources={availableResources}
                dispatch={dispatch}
                handleSummayModalOpen={handleSummayModalOpen}
                statusList={statusList}
              />
            ) : (
              <SkeletonTable active loading columnCount={1} rowCount={5} />
            )}
            {!isFetchingResourceLeaves ? (
              <Leave leaves={leaves} handleSummayModalOpen={handleSummayModalOpen} />
            ) : (
              <SkeletonTable active loading columnCount={1} rowCount={5} />
            )}
          </Col>
          <Col span={18}>
            {isFetchingPublicHolidays && (
              <div>
                <Spin size="large" className="loading-spin" />
              </div>
            )}
            {!isGettingCompanyConfig && company?.id && (
              <Calendar
                companyHolidays={companyHolidays}
                publicHolidays={publicHolidays}
                resourceReturnSummary={resourceReturnSummary}
                dispatch={dispatch}
                handleSummayModalOpen={handleSummayModalOpen}
                handleSelectDaySolt={handleSelectDaySolt}
                fetchPublicHolidays={(year: number) => {
                  setSelectedYear(year);
                }}
                country={company?.countryName}
                state={company?.stateName}
                holidayTypes={company?.holidayType}
                nonWorkingDays={company?.nonWorkingDay}
              />
            )}
          </Col>
        </Row>
        <ResourceSummaryModal
          isModalVisible={isSummaryModalOpen}
          handleOk={() => setSummaryModalOpen(false)}
          handleCancel={() => setSummaryModalOpen(false)}
          loading={isFetchingCurrentResource}
          resource={currentResource}
          onJobUpdateComplete={() => {
            fetchResourceReturnSummary();
            fetchAvailableResources();
          }}
          onResourceUpdateComplete={() => {
            fetchResourceReturnSummary();
            fetchAvailableResources();
          }}
          onLeaveUpdateComplete={fetchLeaves}
        />
        <CalenderDayView
          isVisible={isDayViewExpand}
          handleClose={() => setDayViewExpand(false)}
          resourceReturnSummary={filterResources}
          slotDate={selectedSlotDate}
          handleResourceClick={handleSummayModalOpen}
          slotEvent={slotEvent}
        />
      </Access>
    </>
  );
};

export default connect(
  ({ holiday, resource, loading, leave, status, company }: ConnectState) => {
    return {
      companyHolidays: holiday.holidays,
      publicHolidays: holiday.publicHolidays,
      resources: resource.resources,
      resourceReturnSummary: resource.returnSummary,
      availableResources: resource.availableResources,
      currentResource: resource.currentResource,
      isFetchingCurrentResource: loading.effects['resource/fetchById'],
      isFetchingResourceLeaves: loading.effects['leave/fetch'],
      isFetchingPublicHolidays: loading.effects['holiday/fetchPublicHolidays'],
      isFetchingReturnSummary: loading.effects['resource/fetchResourceReturnSummary'],
      leaves: leave.leaves,
      statusList: status.statusList,
      company: company.configurations,
      isGettingCompanyConfig: loading.models.company,
    };
  }
)(ReturningAvailable);

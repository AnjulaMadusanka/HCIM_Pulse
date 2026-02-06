import React, { useState, useCallback, useEffect } from 'react';
import { Card, Alert, notification } from 'antd';
import { useAccess, Access, Dispatch } from 'umi';
import moment from 'moment-timezone';

import FullCalendar from '@/components/FullCalendar';
import { getSession } from '@/session/auth';
import { lowerCase, orderBy } from 'lodash';
import { convertTimeUnixToCompanyTimezone } from '@/utils/utils';

type CalendarProps = {
  dispatch: Dispatch;
  loading?: boolean;
  handleSelectDaySolt: any;
  companyHolidays: any[];
  publicHolidays: any[];
  resourceReturnSummary: any[];
  handleSummayModalOpen: any;
  fetchPublicHolidays: (year: number) => void;
  country: any;
  state: any;
  holidayTypes: any;
  nonWorkingDays: any;
};

const initEvents: any[] = [];

const Calendar: React.FC<CalendarProps> = (props) => {
  const {
    // loading,
    companyHolidays,
    publicHolidays,
    resourceReturnSummary,
    dispatch,
    handleSummayModalOpen,
    handleSelectDaySolt,
    fetchPublicHolidays,
    country,
    state,
    holidayTypes,
    nonWorkingDays,
  } = props;
  const access = useAccess();
  const [events, setEvents] = useState(initEvents);
  const { companyTimezone } = getSession();

  const processEvents = useCallback(() => {
    const allHolidays = [...(companyHolidays || []), ...(publicHolidays || [])];
    const holidayList = allHolidays.map((holiday) => {
      return {
        id: holiday.id,
        title: holiday.title,
        subTitle: '',
        start: moment.unix(holiday?.startDate).startOf('days').toDate(),
        end: moment.unix(holiday?.endDate).endOf('days').toDate(),
        type: holiday?.type,
        color: '#FFC53D',
        subdivisions: holiday?.subdivisionsList ? holiday?.subdivisionsList : [],
        backgroundColor: '#FFF2D3',
      };
    });

    let resourceReturnList: any = [];

    for (const resource of resourceReturnSummary) {
      const upcomingJobs =
        resource?.jobs
          .filter(
            (job: any) =>
              job.startDate >= moment().tz(companyTimezone).startOf('days').unix()
          )
          .sort((a: any, b: any) => a?.startDate - b?.startDate) || [];
      const isUpcomingOnCurrentDay =
        upcomingJobs[0]?.startDate <= moment().tz(companyTimezone).startOf('days').unix();

      const event = resource?.jobs
        .sort((a: any, b: any) => a?.endDate - b?.endDate)
        .filter(
          (job: any) =>
            isUpcomingOnCurrentDay
              ? job?.endDate >= moment().tz(companyTimezone).endOf('days').unix() &&
                job?.startDate <= moment().tz(companyTimezone).endOf('days').unix()
              : job?.endDate >= moment().tz(companyTimezone).endOf('days').unix() &&
                job?.startDate <= moment().tz(companyTimezone).endOf('days').unix()
          // moment().unix() < job?.endDate + 86400
        )
        .map((job: any, index: number) => {
          const jobReturnDate = checkCalenderHoliday(
            holidayTypes?.length === 1 && holidayTypes?.includes('non_working')
              ? job?.endDate
              : job?.endDate + 86400
          );
          return {
            id: job?.id,
            title: resource?.name,
            subTitile: `(${resource?.level?.shortName}) ${job?.returnPercentage || 0}%`,
            start: jobReturnDate,
            end: jobReturnDate,
            type: 'resource',
            color:
              resource?.jobs?.length === 1
                ? '#000000'
                : index === 0 && isUpcomingOnCurrentDay
                ? upcomingJobs[1]?.status?.colorCode || '#000000'
                : index === 0
                ? upcomingJobs[0]?.status?.colorCode || '#000000'
                : '#000000',
            resourceId: resource.id,
            jobStartDate: moment
              .unix(job?.startDate)
              .tz(companyTimezone)
              .startOf('days')
              .toDate(),
            jobEndDate: moment
              .unix(job?.startDate)
              .tz(companyTimezone)
              .startOf('days')
              .toDate(),
            slotEndDate: moment
              .unix(job?.endDate)
              .tz(companyTimezone)
              .startOf('days')
              .toDate(),
          };
        });
      resourceReturnList = resourceReturnList.concat(event);
    }

    setEvents([...holidayList, ...resourceReturnList]);
  }, [publicHolidays, companyHolidays, resourceReturnSummary]);

  useEffect(() => {
    processEvents();
  }, [processEvents]);

  const publicHolidayList = publicHolidays?.map((holiday: any) => {
    return {
      id: holiday?.id,
      title: holiday?.title,
      startDate: moment(
        convertTimeUnixToCompanyTimezone(holiday?.startDate, 'YYYY-MM-DD')
      )
        .startOf('days')
        .unix(),
      endDate: moment(convertTimeUnixToCompanyTimezone(holiday?.endDate, 'YYYY-MM-DD'))
        .endOf('days')
        .unix(),
    };
  });
  /** check job end date is a company holiday */
  const checkCalenderHoliday = (date: any) => {
    let newDate: any = date;
    let holidays: any[] = [];

    if (holidayTypes.includes('company') && !holidayTypes.includes('public')) {
      holidays = companyHolidays;
    }
    if (!holidayTypes.includes('company') && holidayTypes.includes('public')) {
      holidays = publicHolidayList;
    }
    if (holidayTypes.includes('company') && holidayTypes.includes('public')) {
      holidays = orderBy(companyHolidays?.concat(publicHolidayList), ["startDate"], ["asc"]);
    }
    if (holidays?.length) {
      for (const holiday of holidays) {
        if (holiday?.endDate >= newDate && holiday?.startDate <= newDate) {
          newDate = holiday?.endDate + 86400;
          if (holidayTypes.includes('non_working')) {
            for (const nonWorkingDay of nonWorkingDays) {
              const newDateFormat = convertTimeUnixToCompanyTimezone(newDate, 'dddd');
              if (nonWorkingDay === lowerCase(newDateFormat)) {
                newDate = newDate + 86400;
              }
            }
          }
        } else {
          if (holidayTypes.includes('non_working')) {
            for (const nonWorkingDay of nonWorkingDays) {
              const newDateFormat = convertTimeUnixToCompanyTimezone(newDate, 'dddd');
              if (nonWorkingDay === lowerCase(newDateFormat)) {
                newDate = newDate + 86400;
              }
            }
          }
        }
      }
    } else {
      if (holidayTypes.includes('non_working')) {
        nonWorkingDays.map((nonWorkingDay: any) => {
          let returnDate = newDate + 86400;
          let newDateFormat = convertTimeUnixToCompanyTimezone(returnDate, 'dddd');
          if (nonWorkingDays?.includes(lowerCase(newDateFormat))) {
            newDate = returnDate;
          }
        });
      } else {
        newDate = date;
      }
    }
    return newDate
      ? moment
          .unix(
            holidayTypes?.length === 1 && holidayTypes?.includes('non_working')
              ? newDate + 86400
              : newDate
          )
          .tz(companyTimezone)
          .startOf('days')
          .toDate()
      : moment.unix(date).tz(companyTimezone).startOf('days').add(1, 'days').toDate();
  };

  const handleMoveEvent = async ({ event, start, end }: any) => {
    if (event?.type !== 'resource') {
      return;
    }

    if (event.jobStartDate >= moment(end).add(-1, 'days')) {
      notification.error({
        message: `Job Start Date is Behind End Date`,
      });
      return;
    }

    const prevEvents = events;
    const nextEvents = events.map((element) => {
      return element.id == event.id ? { ...element, start, end } : element;
    });
    setEvents(nextEvents);
    await dispatch({
      payload: {
        endDate: moment(start).add(-1, 'days').endOf('day').unix(),
        id: event?.id,
      },
      type: 'job/update',
      onComplete: (isSucess: boolean) => {
        if(!isSucess) {
          setEvents(prevEvents)
        }
      }
    });

    // alert(`${event.title} was dropped onto ${updatedEvent.start}`)
  };

  const handleSelectEvent = (event: any) => {
    if (event?.type === 'resource') {
      handleSummayModalOpen(event?.resourceId, event?.id);
    }
  };

  const handleSelectSlot = (slotData: any) => {
    const { start, end, slots } = slotData;
    if (slots?.length === 1) {
      const resources = events.filter(
        (event) => event.start >= start && event.start < end && event.type === 'resource'
      );
      if (resources?.length) {
        handleSelectDaySolt(start, resources);
      }
    }
  };

  return (
    <>
      <Access
        accessible={access.canViewReturningAvailable}
        fallback={<Alert message="Access Denied" banner />}>
        <Card style={{ height: '100%' }}>
          <FullCalendar
            events={events}
            handleMoveEvent={handleMoveEvent}
            handleSelectEvent={handleSelectEvent}
            handleSelectSlot={handleSelectSlot}
            fetchPublicHoliday={(year: number) => {
              fetchPublicHolidays(year);
            }}
            country={country}
            state={state}
          />
        </Card>
      </Access>
    </>
  );
};

export default Calendar;

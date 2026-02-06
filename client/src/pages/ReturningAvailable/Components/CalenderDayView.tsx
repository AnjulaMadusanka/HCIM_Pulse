import React, { useEffect, useMemo, useState } from 'react';
import { Button, Card, Col, Drawer, Row, Typography } from 'antd';
import moment from 'moment';
import { CloseOutlined } from '@ant-design/icons';

const { Text } = Typography;
import styles from './calendarDayView.less';


interface ICalenderDayViewProps {
  loading?: boolean;
  isVisible: boolean;
  handleClose: () => void;
  resourceReturnSummary: any[];
  slotDate: any;
  handleResourceClick: any;
  slotEvent: any;
}

const CalenderDayView: React.FC<ICalenderDayViewProps> = (props) => {
  const {
    isVisible,
    handleClose,
    resourceReturnSummary,
    handleResourceClick,
    slotDate,
    slotEvent,
  } = props;

  const [selectedDayResources, setSelectedDayResources] = useState([]);

  useEffect(() => {
    const resourceIds = slotEvent?.map((event: any) => event?.resourceId) || [];
    const resourcesData: any = resourceReturnSummary.filter((element: any) =>
      resourceIds.includes(element?.id)
    );
    setSelectedDayResources(resourcesData);
  }, [slotEvent, resourceReturnSummary]);

  const OnGoingJobs = ({ resource }: any) =>
    useMemo(() => {
      const JobList = resource?.jobs || [];
      const ongoingJobList = JobList.filter(
        (job: any) => job?.startDate < moment().unix() && moment().unix() < job?.endDate
      ).sort((a: any, b: any) => a?.endDate - b?.endDate);
      const upcomingJobs =
        resource?.jobs
          .filter((job: any) => job.startDate > moment().startOf('days').unix())
          .sort((a: any, b: any) => a?.startDate - b?.startDate) || [];
      return (
        <Col span={24} xs={24} sm={24} md={8} lg={8} xl={8}>
          <Card
            onClick={() => handleResourceClick(resource?.id)}
            bodyStyle={{ padding: 4, minHeight: 70 }}
            style={{
              borderRadius: 5,
              borderLeftWidth: '5px',
              borderLeftColor:
                resource?.jobs?.length === 1
                  ? '#000000'
                  : ongoingJobList.length
                  ? upcomingJobs[0]?.status?.colorCode || '#000000'
                  : '#000000',
              cursor:"pointer",
            }}>
            <Row>
              <Col span={21} xs={21} sm={21} md={21} lg={21} xl={21}>
                <div>
                  <Text style={{ fontWeight: 600, fontSize: 14 }}>{resource?.name}</Text>{' '}
                  ({resource?.level?.shortName})
                </div>
                <>
                  {!!ongoingJobList.length && (
                    <div style={{ fontSize: 12 }}>
                      {moment
                        .unix(ongoingJobList[0]?.endDate + 86400)
                        .format('Do MMM YYYY')}{' '}
                      returns from {ongoingJobList[0]?.client?.name}
                    </div>
                  )}
                  <div>
                    {/* {ongoingJobList[1] ? (
                        <div
                          style={{
                            color: `${ongoingJobList[1]?.status?.colorCode}`,
                            fontSize: 12,
                          }}>
                          {moment
                            .unix(ongoingJobList[1]?.startDate)
                            .format('Do MMM YYYY')}{' '}
                          {ongoingJobList[1]?.status?.name} at{' '}
                          {ongoingJobList[1]?.client?.name}
                        </div>
                      ) : ( */}
                    {/* )} */}
                    {!upcomingJobs?.length ? (
                      <div style={{ color: '4f4f4f', fontSize: 12 }}>Available</div>
                    ): (
                      <div style={{ color: upcomingJobs[0]?.status?.colorCode, fontSize: 12}}>
                       {moment
                            .unix(upcomingJobs[0]?.startDate)
                            .format('Do MMM YYYY')}{' '}
                          {upcomingJobs[0]?.status?.name} at{' '}
                          {upcomingJobs[0]?.client?.name}
                      </div>
                    )}
                  </div>
                </>
              </Col>
              <Col span={3} xs={3} sm={3} md={3} lg={3} xl={3}>
                {!!ongoingJobList.length && (
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'row-reverse',
                      padding: 10,
                    }}>
                    <Text style={{ fontSize: '9px' }}>RP</Text>
                    <Text style={{ fontSize: '20px' }}>
                      {ongoingJobList[0]?.returnPercentage || 0}%
                    </Text>
                  </div>
                )}
              </Col>
            </Row>
          </Card>
        </Col>
      );
    }, []);

  return (
    <Drawer
      placement="right"
      closable={false}
      onClose={handleClose}
      visible={isVisible}
      getContainer={false}
      mask={false}
      size={'large'}
      closeIcon={<CloseOutlined />}
      autoFocus={false}
      bodyStyle={{ paddingTop: 0 }}
      className={styles.drawerMainWrapper}
      title={
        <Row justify="end">
          <Button
            onClick={handleClose}
            size="large"
            shape="circle"
            icon={<CloseOutlined />}
          />
        </Row>
      }
      headerStyle={{ border: 'none' }}
      style={{ position: 'absolute', width: isVisible ? '100%' : 0, zIndex: 99 }}>
      <Row gutter={[15, 10]}>
        <Col xs={24} sm={24} md={3} lg={3} xl={3}>
          <Row>
            <Col
              span={24}
              style={{
                textAlign: 'center',
                lineHeight: 1,
                padding: 20,
                backgroundColor: 'rgba(0, 0, 0, 0.13)',
                borderTopRightRadius: 20,
                borderBottomRightRadius: 20,
                left: -30,
              }}>
              <h1 style={{ fontSize: 80, margin: 0, color: '#212121' }}>
                {moment(slotDate).format('D')}
              </h1>
              <p style={{ fontSize: 50, margin: 0, color: '#4d4d4d' }}>
                {moment(slotDate).format('MMM')}
              </p>
            </Col>
          </Row>
        </Col>
        <Col xs={24} sm={24} md={19} lg={19} xl={19}>
          <Row gutter={[{ xs: 8, sm: 8, md: 8, lg: 8, xl: 8 }, 16]}>
            {selectedDayResources.map((resource: any) => (
              <OnGoingJobs resource={resource} />
            ))}
          </Row>
        </Col>
      </Row>
    </Drawer>
  );
};

export default CalenderDayView;

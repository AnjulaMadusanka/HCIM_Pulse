import React from 'react';
import { Card, Col, Empty, Row, Tooltip, Typography, Spin, Space } from 'antd';
import moment from 'moment';
import 'moment/locale/es';
import { isEmpty } from 'lodash';
import StatusLegend from '@/components/StatusLegend';
import './styles/availableresource.less';
moment.locale('en');

interface AvailableResNextTwoMonthProps {
  availableNextTwoMonthResData?: any;
  statusList?: any;
  isLoading: boolean;
  handleOpenSummaryModal: any;
}
export const ResourceInTwoMonths: React.FC<AvailableResNextTwoMonthProps> = (props) => {
  const {
    availableNextTwoMonthResData: resources,
    statusList,
    isLoading,
    handleOpenSummaryModal,
  } = props;

  const { Text } = Typography;

  return (
    <div>
      <Card
        className="avail-res-container"
        title="Resources returning in next 2 months"
        extra={<StatusLegend statusList={statusList} placement={'left'} />}>
        <div className="avail-res-sub-container">
          {isLoading ? (
            <Space className="laoding-space">
              <Spin size="large" />
            </Space>
          ) : !isEmpty(resources) ? (
            resources.map((resource: any) => {
              return (
                <Card
                  onClick={() => {
                    handleOpenSummaryModal(resource.id);
                  }}
                  className="avail-res-resource-card"
                  style={{
                    borderLeftColor: resource.jobs[1]
                      ? `${resource.jobs[1]?.status.colorCode}`
                      : `#595959`,
                  }}>
                  <Row>
                    <Col span={20}>
                      <div>
                        <Text className="avail-res-resource-name">{resource.name}</Text> (
                        <Tooltip title={resource.level.name}>
                          {resource.level.shortName})
                        </Tooltip>
                      </div>
                      {resource.jobs?.length > 0 && (
                        <div>
                          {moment.unix(resource.jobs[0].endDate + 86400).format('Do MMM YYYY')}{' '}
                          returns from {resource.jobs[0]?.client?.name}
                        </div>
                      )}
                      <div>
                        {resource.jobs[1] ? (
                          <div style={{ color: `${resource.jobs[1].status.colorCode}` }}>
                            {moment
                              .unix(resource.jobs[1].startDate)
                              .format('Do MMM YYYY')}{' '}
                            {resource.jobs[1].status.name} at{' '}
                            {resource.jobs[1].client.name}
                          </div>
                        ) : (
                          <div className="res-available-state">Available</div>
                        )}
                      </div>
                    </Col>
                    <Col span={4}>
                      {resource.jobs.length > 0 && (
                        <div className="avail-res-rp-container">
                          <Text>RP {resource.jobs[0]?.returnPercentage}%</Text>
                        </div>
                      )}
                    </Col>
                  </Row>
                </Card>
              );
            })
          ) : (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
          )}
        </div>
      </Card>
    </div>
  );
};

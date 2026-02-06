import React from 'react';
import { Card, Progress, Typography, Space, Spin, Empty } from 'antd';
import { isEmpty } from 'lodash';
import "../style.less";

interface UtlizationProps {
  divisionList: any[];
  isLoading: boolean;
}

export const Utilization: React.FC<UtlizationProps> = (props) => {
  const { divisionList, isLoading } = props;
  const { Title } = Typography;
  return (
    <>
      {isLoading ? (
        <Card title="Utilization" className="main-card">
          <Space className='loading-space'>
            <Spin size="large" />
          </Space>
        </Card>
      ) : isEmpty(divisionList) ? (
        <Card title="Utilization" className="main-card">
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
        </Card>
      ) : (
        <Card title="Utilization" className="main-card">
          {divisionList?.map((division: any) => {
            return (
              <Card.Grid
                hoverable={false}
                className="division-card">
                <Title
                  type="secondary"
                  style={{
                    fontSize: '12px',
                  }}>
                  {division.divisionName}
                </Title>
                <Progress
                  strokeColor={'#1890ff'}
                  percent={
                    division.allDivisionResourceCount !== 0
                      ? Math.round(
                          (division.jobAssignedResourceCount /
                            division.allDivisionResourceCount) *
                            100
                        )
                      : 0
                  }
                  status="active"
                />
              </Card.Grid>
            );
          })}
        </Card>
      )}
    </>
  );
};

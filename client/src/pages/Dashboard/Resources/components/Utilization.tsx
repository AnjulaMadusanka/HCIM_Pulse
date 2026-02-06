import React from 'react';
import { Card, Progress, Typography } from 'antd';
import "./styles/utilization.less";

interface UtlizationProps {
  divisionList: any[];
}

export const Utilization: React.FC<UtlizationProps> = (props) => {
  const { divisionList } = props;
  const { Title } = Typography;

  return (
    <div style={{paddingBottom: 16}}>
        <Card
          title="Utilization"
          className="util-container">
          <div className="sub-util-container">
            {divisionList?.map((division: any) => {
              return (
                <Card
                  bordered={false}
                  hoverable={false}
                  className="util-card">
                  <Title
                    type="secondary"
                    style={{
                      fontSize: '12px',
                    }}>
                    {division.divisionName}
                  </Title>
                  <Progress
                    strokeColor="#62DAAB "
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
                </Card>
              );
            })}
          </div>
        </Card>
    </div>
  );
};

import React from 'react';
import { Card, Spin, Space, Empty } from 'antd';
import { Line } from '@ant-design/charts';
import { isEmpty } from 'lodash';
import "../style.less"
interface RevenueTargetProps {
  data: any;
  isLoading: boolean;
}
export const RevenueVsTragetGraph: React.FC<RevenueTargetProps> = (props) => {
  const { data, isLoading } = props;
  return (
    <Card
      title={
        'Revenue vs. Target - Combined (12 Months Back from Today to 6 Months Forward)'
      }>
      {isLoading ? (
        <Space className="loading-space">
          <Spin size="large" />
        </Space>
      ) : isEmpty(data) ? (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
      ) : (
        <Line
          data={data}
          xField="month"
          yField="value"
          seriesField="category"
          yAxis={{
            title: {
              text: 'value ($)',
            },
          }}
        />
      )}
    </Card>
  );
};

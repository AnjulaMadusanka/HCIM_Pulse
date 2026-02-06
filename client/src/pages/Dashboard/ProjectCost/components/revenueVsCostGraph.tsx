import React, { ReactNode } from 'react';
import { Card, Space, Spin } from 'antd';
import { Column } from '@ant-design/plots';
import style from '../styles.less';

interface GraphProps {
  data: any[];
  seriesField: string;
  xField: string;
  yField: string;
  isGroup: boolean;
  xAxisTitle: string;
  yAxisTitle: string;
  graphTitle: ReactNode;
  isLoading: boolean;
}
export const RevenueVsCostGraph: React.FC<GraphProps> = (props) => {
  const {
    data,
    xField,
    yField,
    seriesField,
    isGroup,
    xAxisTitle,
    yAxisTitle,
    graphTitle,
    isLoading,
  } = props;
  return (
    <Card title={graphTitle}>
      {!isLoading ? (
        <Column
          data={data}
          isGroup={isGroup}
          xField={xField}
          yField={yField}
          seriesField={seriesField}
          xAxis={{
            title: {
              text: xAxisTitle,
            },
          }}
          yAxis={{
            title: {
              text: yAxisTitle,
            },
          }}
          legend={{
            layout: 'horizontal',
            offsetX: 26,
            offsetY: -7,
          }}
          tooltip={{
            formatter: (data: any) => {
              return {
                name: data?.name,
                month: data?.month,
                value: data?.value?.toLocaleString('en-US', {
                  style: 'currency',
                  currency: 'USD',
                }),
              };
            },
          }}
          slider={{
            start: 0.6,
            end: 1
          }}
        />
      ) : (
        <Space className={style.laoding_space}>
          <Spin size="large" />
        </Space>
      )}
    </Card>
  );
};

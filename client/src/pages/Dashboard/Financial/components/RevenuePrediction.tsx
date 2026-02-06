import React, { useRef, useState } from 'react';
import { IntlProvider, enUSIntl } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import { Card, Empty, Space, Spin } from 'antd';
import type { ProColumns, ColumnsState } from '@ant-design/pro-table';
import { isEmpty } from 'lodash';
import "../style.less";
interface revenuePredictionProps {
  data: any;
  isLoading: boolean;
}

interface ActionType {
  reload: (resetPageIndex?: boolean) => void;
  reloadAndRest: () => void;
  reset: () => void;
  clearSelected?: () => void;
  startEditable: (rowKey: Key) => boolean;
  cancelEditable: (rowKey: Key) => boolean;
}

export const RevenuePredictionTable: React.FC<revenuePredictionProps> = (props) => {
  const { data, isLoading } = props;
  const ref = useRef<ActionType>();
  const [columnsStateMap, setColumnsStateMap] = useState<Record<string, ColumnsState>>({
    description: {
      show: false,
    },
  });
  let dataSource: any[] = [];
  if (!isEmpty(data)) {
    dataSource = [
      {
        location: 'Onshore',
        firstMonth: data?.onshoreData[0].month,
        firstMonthHeadCount: data?.onshoreData[0].headCount,
        firstMonthRevenue: `$${data?.onshoreData[0].revenue}`,
        secondMonth: data?.onshoreData[1].month,
        secondMonthHeadCount: data?.onshoreData[1].headCount,
        secondMonthRevenue: `$${data?.onshoreData[1].revenue}`,
        thirdMonth: data?.onshoreData[2].month,
        thirdMonthHeadCount: data?.onshoreData[2].headCount,
        thirdMonthRevenue: `$${data?.onshoreData[2].revenue}`,
      },
      {
        location: 'Offshore',
        firstMonth: data?.offshoreData[0].month,
        firstMonthHeadCount: data?.offshoreData[0].headCount,
        firstMonthRevenue: `$${data?.offshoreData[0].revenue}`,
        secondMonth: data?.offshoreData[1].month,
        secondMonthHeadCount: data?.offshoreData[1].headCount,
        secondMonthRevenue: `$${data?.offshoreData[1].revenue}`,
        thirdMonth: data?.offshoreData[2].month,
        thirdMonthHeadCount: data?.offshoreData[2].headCount,
        thirdMonthRevenue: `$${data?.offshoreData[2].revenue}`,
      },
      {
        location: 'Total',
        firstMonth: data?.offshoreData[0].month,
        firstMonthHeadCount:
          data?.onshoreData[0].headCount + data?.offshoreData[0].headCount,
        firstMonthRevenue: `$${
          data?.onshoreData[0].revenue + data?.offshoreData[0].revenue
        }`,
        secondMonth: data?.offshoreData[1].month,
        secondMonthHeadCount:
          data?.onshoreData[1].headCount + data?.offshoreData[1].headCount,
        secondMonthRevenue: `$${
          data?.onshoreData[1].revenue + data?.offshoreData[1].revenue
        }`,
        thirdMonth: data?.offshoreData[2].month,
        thirdMonthHeadCount:
          data?.onshoreData[2].headCount + data?.offshoreData[2].headCount,
        thirdMonthRevenue: `$${
          data?.onshoreData[2].revenue + data?.offshoreData[2].revenue
        }`,
      },
    ];
  }

  const columns: ProColumns[] = [
    {
      title: '',
      children: [
        {
          title: 'Location',
          dataIndex: 'location',
        },
      ],
    },
    {
      title: dataSource[0]?.firstMonth,
      children: [
        {
          title: 'Head Count',
          dataIndex: 'firstMonthHeadCount',
        },
        {
          title: 'Revenue',
          dataIndex: 'firstMonthRevenue',
        },
      ],
    },
    {
      title: dataSource[0]?.secondMonth,
      children: [
        {
          title: 'Head Count',
          dataIndex: 'secondMonthHeadCount',
        },
        {
          title: 'Revenue',
          dataIndex: 'secondMonthRevenue',
        },
      ],
    },
    {
      title: dataSource[0]?.thirdMonth,
      children: [
        {
          title: 'Head Count',
          dataIndex: 'thirdMonthHeadCount',
        },
        {
          title: 'Revenue',
          dataIndex: 'thirdMonthRevenue',
        },
      ],
    },
  ];
  return (
    <Card title="Revenue Prediction" className="table-container">
      {isLoading ? (
        <Space className="loading-space">
          <Spin size="large" />
        </Space>
      ) : isEmpty(data) || !data?.onshoreData || !data.offshoreData ? (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
      ) : (
        <IntlProvider value={enUSIntl}>
          <ProTable<{}>
            tableStyle={{ minHeight: '100%' }}
            search={false}
            columns={columns}
            dataSource={dataSource}
            cardBordered={{
              search: false,
            }}
            options={{
              reload: false,
              setting: false,
              density: false,
            }}
            actionRef={ref}
            pagination={false}
            columnsStateMap={columnsStateMap}
            onColumnsStateChange={(map) => setColumnsStateMap(map)}
          />
        </IntlProvider>
      )}
    </Card>
  );
};

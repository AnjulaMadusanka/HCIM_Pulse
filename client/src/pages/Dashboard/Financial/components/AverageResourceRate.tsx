import React, { useRef, useState } from 'react';
import { Card, Space, Spin, Empty } from 'antd';
import { IntlProvider, enUSIntl } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import type { ProColumns, ColumnsState } from '@ant-design/pro-table';
import { isEmpty } from 'lodash';
import "../style.less"

interface divisionAvgRateProps {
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

export const AveragerResourceRate: React.FC<divisionAvgRateProps> = (props) => {
  const { data, isLoading } = props;

  const [columnsStateMap, setColumnsStateMap] = useState<Record<string, ColumnsState>>({
    description: {
      show: false,
    },
  });

  const dataSource = data.map((resource: any) => {
    return {
      key: resource.id,
      name: resource.name,
      rate: `$${resource.averageRate}`,
    };
  });

  const ref = useRef<ActionType>();
  const columns: ProColumns[] = [
    {
      title: 'Division',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Rate',
      dataIndex: 'rate',
      key: 'rate',
    },
  ];
  return (
    <Card
      title={'Average Rate per Resource'}
      className="table_container">
      {isLoading ? (
        <Space className="loading-space">
          <Spin size="large" />
        </Space>
      ) : isEmpty(data) ? (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
      ) : (
        <IntlProvider value={enUSIntl}>
          <ProTable<{}>
            tableStyle={{
              minHeight: '100%',
            }}
            search={false}
            dataSource={dataSource}
            columns={columns}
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

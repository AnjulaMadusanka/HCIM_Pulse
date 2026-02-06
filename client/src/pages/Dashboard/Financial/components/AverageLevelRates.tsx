import React, { useRef, useState } from 'react';
import { Card, Space, Spin, Empty } from 'antd';
import { IntlProvider, enUSIntl } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import type { ProColumns, ColumnsState } from '@ant-design/pro-table';
import _, { isEmpty } from 'lodash';
import "../style.less";

interface LevelBasedAvgRateProps {
  data: any;
  divisionList: any;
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

export const AverageLevelRates: React.FC<LevelBasedAvgRateProps> = (props) => {
  const { data, divisionList, isLoading } = props;
  const [columnsStateMap, setColumnsStateMap] = useState<Record<string, ColumnsState>>({
    description: {
      show: false,
    },
  });

  const ref = useRef<ActionType>();

  const allDivisionData = data.map((element: any) => {
    return {
      ...element,
      divisionList: _.uniqBy(element.divisionList.concat(divisionList), 'id'),
    };
  });
  const tableData: any = allDivisionData.map((element: any) => {
    const newDivisonList = element.divisionList.map((division: any) => {
      return {
        id: division.id,
        name: division.name,
        rate: division.averageRate
          ? `$${Math.round((division.averageRate + Number.EPSILON) * 100) / 100}`
          : `$${0}`,
      };
    });
    return {
      levelId: element.levelId,
      levelName: element.levelName,
      divisionList: newDivisonList,
    };
  });

  const columns: ProColumns[] = [
    {
      title: 'Level',
      dataIndex: 'levelName',
      key: 'levelId',
    },
  ];

  divisionList.map((division: any) => {
    columns.push({
      title: division.name,
      dataIndex: division.name,
    });
  });

  const dataSet = tableData.map((data: any) => {
    let divisions: any = [];
    data.divisionList.map((element: any) => {
      divisions[element.name] = element.rate;
    });
    return {
      levelName: data.levelName,
      ...divisions,
    };
  });

  return (
    <Card title={'Average Rates based on Level'}>
      {isLoading ? (
        <Space className="loading-space">
          <Spin size="large" />
        </Space>
      ) : isEmpty(dataSet) ? (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
      ) : (
        <IntlProvider value={enUSIntl}>
          <ProTable<{}>
            tableStyle={{
              overflowX: 'auto',
            }}
            dataSource={dataSet}
            search={false}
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

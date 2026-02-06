import React, { useEffect, useState } from 'react';
import { Card, Space, Spin } from 'antd';
import style from '../styles.less';
import ProTable from '@ant-design/pro-table';
import { uniqBy } from 'lodash';

interface TableProps {
  tableData: any[];
  isLoading: boolean;
  yearsList: string[];
}

const monthList: string[] = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC',
];

export const RevenueVsCostTable: React.FC<TableProps> = (props) => {
  const { tableData, isLoading, yearsList } = props;
  const columns = [
    {
      title: 'Value',
      dataIndex: 'name',
      fixed: true,
    },
  ];
  const [columnList, setColumnList] = useState<any>(columns);

  useEffect(() => {
    const newColumns = yearsList.sort()?.map((year: string) => {
      return {
        title: year,
        children: monthList.map((month: string) => {
          return {
            title: month,
            dataIndex: `${year}-${month.toLowerCase()}`
          }
        })
      }
    })
    setColumnList([...columnList, ...newColumns])
  },[tableData])

  return (
    <Card title={'Monthly Revenue vs Cost'}>
      {isLoading ? (
        <Space className={style.laoding_space}>
          <Spin size="large" />
        </Space>
      ) : (
        <ProTable
          columns={uniqBy(columnList, "title")}
          dataSource={tableData}
          bordered
          pagination={false}
          options={{
            setting: false,
            reload: false,
            density: false
          }}
          search={false}
          scroll={{
            x: 'max-content',
          }}
        />
      )}
    </Card>
  );
};

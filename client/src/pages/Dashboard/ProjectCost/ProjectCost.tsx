import React, { useCallback, useEffect, useState } from 'react';
import { connect, Dispatch, ConnectProps } from 'umi';
import { ConnectState } from '@/models/connect';
import { Row, Col, Typography } from 'antd';
import { RevenueVsCostGraph } from './components/revenueVsCostGraph';
import { RevenueVsCostTable } from './components/revenueVsCostTable';
import styles from './styles.less';
import { ProFormSelect } from '@ant-design/pro-form';

type revenueCostType = {
  name: string;
  value: number;
  month: string;
};
type ProjectCostTypes = {
  dispatch: Dispatch;
  revenueCostGraphData: revenueCostType[];
  isLoading: boolean;
  clients: any[];
} & ConnectProps;

const ProjectCost: React.FC<ProjectCostTypes> = (props) => {
  const { dispatch, revenueCostGraphData, clients, isLoading } = props;

  const [selectedClient, setSelectedClient] = useState<string>('all');
  const [tableDataSource, setTableDataSource] = useState<any[]>([]);
  const [yearsList, setYearsList] = useState<string[]>([]);

  const clientList = clients?.map((client: any) => {
    return {
      label: client?.clientName,
      value: client?.id,
    };
  });
  const fetchGraphData = useCallback(async () => {
    await dispatch({
      type: 'report/fetchRevenueCostData',
      payload: {
        client: selectedClient,
      },
    });
  }, [dispatch, selectedClient]);

  const fetchClinetList = useCallback(() => {
    dispatch({
      type: 'client/fetch',
      payload: {},
    });
  }, [dispatch]);

  useEffect(() => {
    fetchGraphData();
    fetchClinetList();
  }, [fetchGraphData, fetchClinetList]);

  //table data source
  const formatTableDate = () => {
    let costData = {
      name: 'Cost ($)',
    };
    let revenueData = {
      name: 'Revenue ($)',
    };
    const years: string[] = [];
    revenueCostGraphData.map((data: any) => {
      const date = data?.month?.toLowerCase().split('-');
      if (!years?.includes(date[0])) {
        years.push(date[0]);
      }
      if (data.name == 'Cost') {
        costData = {
          ...costData,
          [data?.month?.toLowerCase()]: data?.value
            ? data.value?.toLocaleString('en-US', {
                style: 'currency',
                currency: 'USD',
              })
            : null,
        };
      } else if (data.name == 'Revenue') {
        revenueData = {
          ...revenueData,
          [data?.month?.toLowerCase()]: data?.value
            ? data.value?.toLocaleString('en-US', {
                style: 'currency',
                currency: 'USD',
              })
            : null,
        };
      }
    });
    const dataSource = [revenueData, costData];
    setTableDataSource(dataSource ? dataSource : []);
    setYearsList(years);
  };
  useEffect(() => {
    formatTableDate();
  }, [revenueCostGraphData]);

  return (
    <Row gutter={[16, 16]}>
      <Col span={24}>
        <RevenueVsCostGraph
          graphTitle={
            <Row>
              <Col span={16}>
                <Typography.Text>Monthly Revenue & Cost Trend</Typography.Text>
              </Col>
              <Col span={8}>
                <ProFormSelect
                  allowClear={true}
                  showSearch={true}
                  addonBefore={'Client: '}
                  placeholder="Client Name"
                  className={styles.clien_name_select_dropdown}
                  options={clientList}
                  fieldProps={{
                    onSelect: (id: string) => {
                      setSelectedClient(id);
                    },
                    onClear: () => {
                      setSelectedClient('all');
                    },
                  }}
                />
              </Col>
            </Row>
          }
          data={revenueCostGraphData}
          xField="month"
          yField="value"
          isGroup={true}
          seriesField={'name'}
          xAxisTitle={'Month'}
          yAxisTitle={'Value($)'}
          isLoading={isLoading}
        />
      </Col>
      <Col span={24}>
        <RevenueVsCostTable
          tableData={tableDataSource}
          isLoading={isLoading}
          yearsList={yearsList}
        />
      </Col>
    </Row>
  );
};

export default connect(({ report, client, loading }: ConnectState) => {
  return {
    revenueCostGraphData: report.revenueCostData,
    clients: client.clients,
    isLoading: loading.effects['report/fetchRevenueCostData'] || false,
  };
})(ProjectCost);

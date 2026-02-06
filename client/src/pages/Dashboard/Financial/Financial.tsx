import React, { useCallback, useEffect } from 'react';
import type { ConnectState } from '@/models/connect';
import { useAccess, Access, connect, Dispatch, ConnectProps } from 'umi';
import { Alert, Col, Layout, Row } from 'antd';
import { RevenueVsTragetGraph } from './components/RevenuVsTarget';
import { AverageLevelRates } from './components/AverageLevelRates';
import { Utilization } from './components/Utlization';
import { AveragerResourceRate } from './components/AverageResourceRate';
import { RevenuePredictionTable } from './components/RevenuePrediction' 

type Division = {
  id: string;
  name: string;
};

type ReportProps = {
  dispatch: Dispatch;
  loading?: boolean;
  utilizationData: any[];
  divisionAvgRate: any[];
  levelAvgRate: any[];
  divisionList: {
    result: Division[];
    total: number;
  };
  revenueTargetData: any[];
  isFetchingTotalVsRevenu: boolean;
  isFetchAvgLevelRate: boolean;
  isFetchUtilization: boolean;
  isFetchDivisionAvgRate: boolean;
  revenuePredictionData: any[];
  isFetchingRevenuePrediction: boolean;
} & ConnectProps;

const FinancialReport: React.FC<ReportProps> = (props) => {
  const { 
    dispatch, 
    utilizationData, 
    divisionAvgRate, 
    levelAvgRate, 
    divisionList, 
    revenueTargetData,
    isFetchingTotalVsRevenu ,
    isFetchAvgLevelRate,
    isFetchUtilization,
    isFetchDivisionAvgRate,
    revenuePredictionData,
    isFetchingRevenuePrediction,
  } = props;
  const access = useAccess();

  const getUtlizationData = useCallback(async () => {
    await dispatch({
      type: 'report/fetchUtilizationData',
      payload: {},
    });
  }, [dispatch]);

  const getDivisionAvgRate = useCallback(async () => {
    await dispatch({
      type: 'report/fetchDivisionWiseAvgRate',
      payload: {},
    });
  }, [dispatch]);

  const getLevelBasedAvgRate = useCallback(async () => {
    await dispatch({
      type: 'report/fetchLevelBasedAvgRate',
      payload: {},
    });
  }, [dispatch]);
  const getAllDivisions = useCallback(async () => {
    await dispatch({
      type: 'division/fetch',
      payload: {},
    });
  }, [dispatch]);

  const getRevenuTargetData = useCallback(async () => {
    await dispatch({
      type: 'report/fetchRevenuVsTargetData',
      payload: {},
    });
  }, [dispatch]);

  const getRevenuePredictionData = useCallback(async () => {
    await dispatch({
      type: "report/fetchRevenuePredictionData",
      payload: {},
    })
  },[dispatch])

  useEffect(() => {
    getUtlizationData();
    getDivisionAvgRate();
    getLevelBasedAvgRate();
    getAllDivisions();
    getRevenuTargetData();
    getRevenuePredictionData();
  }, [
    getUtlizationData,
    getDivisionAvgRate,
    getLevelBasedAvgRate,
    getAllDivisions,
    getRevenuTargetData,
    getRevenuePredictionData
  ]);
  return (
    <Layout>
      <Access
        accessible={access.canViewDashboard}
        fallback={<Alert message="Access denied" banner />}>
        <Row gutter={[16, 16]}>
          <Col span={24}>
            <RevenueVsTragetGraph 
              data={revenueTargetData}
              isLoading={isFetchingTotalVsRevenu}
            />
          </Col>
          <Col span={24}>
            <AverageLevelRates 
              data={levelAvgRate} 
              divisionList={divisionList.result}
              isLoading={isFetchAvgLevelRate} 
            />
          </Col>
          <Col span={24}>
            <RevenuePredictionTable
              data={revenuePredictionData}
              isLoading={isFetchingRevenuePrediction}
            />
          </Col>
          <Col span={12}>
            <Utilization 
              divisionList={utilizationData}
              isLoading={isFetchUtilization}
            />
          </Col>
          <Col span={12}>
            <AveragerResourceRate 
              data={divisionAvgRate}
              isLoading={isFetchDivisionAvgRate}
            />
          </Col>
        </Row>
      </Access>
    </Layout>
  );
};
export default connect(({ report, status, division, loading }: ConnectState) => {
  return {
    utilizationData: report.utlizationData,
    divisionAvgRate: report.divisionAvgRate,
    levelAvgRate: report.levelBasedAvgRate,
    divisionList: division.divisions,
    revenueTargetData: report.revenueVsTargetData,
    isFetchingTotalVsRevenu : loading.effects['report/fetchRevenuVsTargetData'],
    isFetchAvgLevelRate: loading.effects['report/fetchLevelBasedAvgRate'],
    isFetchUtilization: loading.effects['report/fetchUtilizationData'],
    isFetchDivisionAvgRate: loading.effects['report/fetchDivisionWiseAvgRate'],
    revenuePredictionData: report.revenuePredictionData,
    isFetchingRevenuePrediction: loading.effects["report/fetchRevenuePredictionData"]
  };
})(FinancialReport);

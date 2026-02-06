import React, { useEffect, useMemo, useState } from 'react';
import { Column } from '@ant-design/plots';
import { DetailsModal } from '../modals/DetailsModal';
import _ from 'lodash';

interface AvailableResourceNextMonthProps {
  availableNextMonthResData: any;
  getResData: (type: string, id: string, callBack: (sucess: boolean) => void) => any;
  resourceJobData: any;
  handleOpenSummaryModal: any;
  isComplete: boolean;
}

export const LevelResourcesNextMonth: React.FC<AvailableResourceNextMonthProps> = (
  props
) => {
  const {
    availableNextMonthResData: data,
    getResData,
    resourceJobData,
    handleOpenSummaryModal,
    isComplete,
  } = props;
  const [maxCount, setMaxCount] = useState<number>(0);
  const [openModal, setOpenModal] = useState<boolean>(false);
  const [modalHeadingData, setModalHeadingData] = useState<any>([{}]);
  const [loadingComplete, setLoadingComplete] = useState<boolean>(false);
  
  const handleCancelModal = () => {
    setOpenModal(false);
    setLoadingComplete(false);
  };

  const handleOkModal = () => {
    setOpenModal(false);
  };

  useEffect(() => {
    let maxCount = Math.max(...data.map((element: any) => element.count), 0);
    setMaxCount(maxCount);
  }, [data]);
  const graph = useMemo(() => {
    return (
      <>
          <Column
            data={data}
            xField={'shortName'}
            yField={'count'}
            tooltip={{
              title: "toolTipTitle"
            }}
            label={{
              position: 'middle',
              style: {
                fill: '#FFFFFF',
                opacity: 0.4,
              },
            }}
            xAxis={{
              label: {
                autoHide: true,
                autoRotate: false,
              },
              title: {
                text: 'Levels',
              },
            }}
            yAxis={{
              label: {
                autoHide: true,
                autoRotate: false,
              },
              title: {
                text: 'No of Resources',
              },
            }}
            meta={{
              levelName: {
                alias: 'Levels',
              },
              count: {
                alias: 'Count',
                tickCount: maxCount > 2 ? maxCount : maxCount + 1,
              },
            }}
            color="#FFC700"
            onReady={(plot) => {
              plot.on('plot:click', (evt: any) => {
                const { x, y } = evt;
                const tooltipData = plot.chart.getTooltipItems({ x, y });
                const data = tooltipData.map((dataSet: any) => {
                  getResData('level-nextMonth', dataSet.data.levelId, (success: boolean) => {
                    if(success) {
                      setLoadingComplete(true)
                    }
                  });
                  return {
                    title: dataSet.title,
                    value: dataSet.value,
                  };
                });
                setOpenModal(true);
                setModalHeadingData(data);
              });
            }}
            animation={{
              appear: false
            }}
            slider={{
              start: 0,
              end: 0.33,
            }}
            columnStyle={{
              cursor: 'pointer'
            }}
          />
      </>
    );
  },[data])

  return (
    <>
      {graph}
      {openModal && (
          <DetailsModal
            visible={openModal}
            onCancle={handleCancelModal}
            onOk={handleOkModal}
            modalHeadingData={modalHeadingData}
            resourceJobData={resourceJobData}
            handleOpenSummaryModal={handleOpenSummaryModal}
            isCompleted={loadingComplete || isComplete}
          />
        )}
    </>
  )
};

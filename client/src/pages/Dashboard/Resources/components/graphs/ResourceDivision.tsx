import React, { useEffect, useMemo, useState } from 'react';
import { Bar } from '@ant-design/plots';
import _ from 'lodash';
import { DetailsModal } from '../modals/DetailsModal';

interface AvailableDivisionGraphProps {
  divisionResourcesData: any;
  getResData: (type: string, id: string, callBack: (success: boolean) => void) => any;
  resourceJobData: any;
  handleOpenSummaryModal: any;
  isComplete: boolean;
}

export const ResourceDivsionGraph: React.FC<AvailableDivisionGraphProps> = (props) => {
  const {
    divisionResourcesData: data,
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
    let countArray: any[] = [];
    const outObject = data.reduce((acc: any, element: any) => {
      let estKey = element['divisionId'];
      (acc[estKey] ? acc[estKey] : (acc[estKey] = null || [])).push(element);
      return acc;
    }, {});
    Object.values(outObject).map((objArr: any) => {
      countArray.push(objArr.length);
    });
    let maxCount = Math.max(...countArray.map((value: number) => value), 0);
    setMaxCount(maxCount);
  }, [data]);
  const graph = useMemo(() => {
    return (
      <>
        <Bar
          data={data}
          isStack={true}
          xField="availableResource"
          yField="divisionName"
          yAxis={{
            label: {
              autoHide: true,
              autoRotate: false,
            },
            title: {
              text: 'Divisions',
              rotate: 4.7,
            },
          }}
          xAxis={{
            label: {
              autoHide: true,
              autoRotate: false,
            },
            title: {
              text: 'No of Resources',
            },
          }}
          meta={{
            availableResource: {
              tickCount: maxCount,
            },
          }}
          seriesField="name"
          label={{
            position: 'middle',
          }}
          animation={{
            appear: false,
          }}
          onReady={(plot) => {
            plot.on('plot:click', (evt: any) => {
              const { x, y } = evt;
              const tooltipData = plot.chart.getTooltipItems({ x, y });
              let value: number[] = [];
              const processedData = tooltipData.map((dataSet: any) => {
                value.push(dataSet.data.availableResource);
                return {
                  divisionId: dataSet.data.divisionId,
                  title: dataSet.title,
                };
              });

              if (processedData.length > 0) {
                getResData(
                  'division',
                  processedData[0].divisionId,
                  (success: boolean) => {
                    if (success) {
                      setLoadingComplete(true);
                    }
                  }
                );
                const data = {
                  title: processedData[0].title,
                  value: _.sum(value),
                };
                setOpenModal(true);
                setModalHeadingData([data]);
              }
            });
          }}
          barStyle={{
            cursor: 'pointer',
          }}
        />
      </>
    );
  }, [data]);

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

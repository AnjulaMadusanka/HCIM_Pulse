import React, { useEffect, useMemo, useState } from 'react';
import { Bar } from '@ant-design/plots';
import { DetailsModal } from '../modals/DetailsModal';
import _ from 'lodash';

export interface ResourceSkillsGraphProps {
  skillData: any;
  getResData: (type: string, id: string, callBack: (success: boolean) => void) => any;
  resourceJobData?: any;
  handleOpenSummaryModal: any;
  isComplete: boolean;
}
export const ResourceSkillGraph: React.FC<ResourceSkillsGraphProps> = (props) => {
  const {
    skillData: data,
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
    let maxCount = Math.max(
      ...data.map((element: any) => element.availableResourceCount),
      0
    );
    setMaxCount(maxCount);
  }, [data]);
  const graph = useMemo(() => {
    return (
      <>
        <Bar
          data={data}
          xField="availableResourceCount"
          yField="skillName"
          xAxis={{
            label: {
              autoHide: true,
              autoRotate: false,
            },
            title: {
              text: 'No of Resources',
            },
          }}
          yAxis={{
            label: {
              autoHide: true,
              autoRotate: false,
            },
            title: {
              text: 'Skills',
              position: 'center',
              style: {
                textBaseline: 'top',
              },
              rotate: 4.7,
            },
          }}
          meta={{
            skillName: {
              alias: 'skill',
            },
            availableResourceCount: {
              alias: 'Available',
              tickCount: maxCount > 2 ? maxCount : maxCount + 1,
            },
          }}
          minBarWidth={20}
          maxBarWidth={20}
          color="#62DAAB"
          onReady={(plot) => {
            plot.on('plot:click', (evt: any) => {
              const { x, y } = evt;
              const tooltipData = plot.chart.getTooltipItems({ x, y });
              const data = tooltipData.map((dataSet: any) => {
                getResData('skill', dataSet.data.skillId, (success: boolean) => {
                  if (success) {
                    setLoadingComplete(true);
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
            appear: false,
          }}
          barStyle={{
            cursor: 'pointer',
          }}
          scrollbar={{
            type: 'vertical',
            animate: false,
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
  );
};

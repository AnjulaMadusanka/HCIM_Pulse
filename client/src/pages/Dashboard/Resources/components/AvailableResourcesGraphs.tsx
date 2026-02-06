import React, { useEffect, useState } from 'react';
import { Card, Col, Row, Empty, Spin, Space, Checkbox } from 'antd';
import { LevelResourcesGraph } from './graphs/LevelResourcesGraph';
import { LevelResourcesNextMonth } from './graphs/LevelResourcesNextMonth';
import { ResourceDivsionGraph } from './graphs/ResourceDivision';
import _, { isEmpty } from 'lodash';
import { ResourceSkillGraph } from './graphs/AvailableSkills';
import './styles/availableresource.less';
import { CheckboxChangeEvent } from 'antd/lib/checkbox';


interface AvaialableResourceSkillDto {
  skillId: string;
  skillName: string;
  availableResourceCount: number;
}

export interface GraphProps {
  divisionResourcesData: any;
  levelResurceData: any;
  availableNextMonthResData: any;
  getResData: (type: string, id: string, callBack: (success: boolean) => void) => any;
  resourceJobData: any;
  isFetchingAvailableResource: boolean;
  isFetchingResReturnNextMonth: boolean;
  isFetchingDivisionResource: boolean;
  handleOpenSummaryModal: any;
  isCompelete: boolean;
  isFetchingSkills: boolean;
  availableResourceSkills: AvaialableResourceSkillDto[];
}

export const AvailableResourcesGraphs: React.FC<GraphProps> = (props) => {
  const {
    divisionResourcesData,
    levelResurceData,
    availableNextMonthResData,
    getResData,
    resourceJobData,
    handleOpenSummaryModal,
    isFetchingAvailableResource,
    isFetchingDivisionResource,
    isFetchingResReturnNextMonth,
    isCompelete,
    isFetchingSkills,
    availableResourceSkills,
  } = props;
  const [checked, setIsChecked] = useState<boolean>(false); // state for skills avaliable graph checkbox
  const [skillData, setSkillData] = useState<Array<AvaialableResourceSkillDto>>();
  const handleCheckSkillCheckBox = (event: CheckboxChangeEvent) => {
    setIsChecked(event?.target?.checked);
  };

  useEffect(() => {
    if(checked) {
      setSkillData(availableResourceSkills)
    } else {
      let availablSkills: AvaialableResourceSkillDto[] = [];
      for (const data of availableResourceSkills) {
        if(data?.availableResourceCount !== 0 ) {
          availablSkills.push(data)
        }
      }
      setSkillData(availablSkills)
    }
  }, [checked, setSkillData,availableResourceSkills]);

  return (
    <div>
      <Row gutter={[16, 16]} className="graph-row">
        <Col span={12}>
          <Card title="Resources Available">
            {isFetchingAvailableResource ? (
              <Space className="laoding-space">
                <Spin size="large" />
              </Space>
            ) : !isEmpty(levelResurceData) ? (
              <LevelResourcesGraph
                levelResurceData={levelResurceData ? levelResurceData : []}
                getResData={getResData}
                resourceJobData={resourceJobData}
                handleOpenSummaryModal={handleOpenSummaryModal}
                isComplete={isCompelete}
              />
            ) : (
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
            )}
          </Card>
        </Col>
        <Col span={12}>
          <Card title="Resource returning in next month">
            {isFetchingResReturnNextMonth ? (
              <Space className="laoding-space">
                <Spin size="large" />
              </Space>
            ) : !isEmpty(availableNextMonthResData) ? (
              <LevelResourcesNextMonth
                availableNextMonthResData={
                  availableNextMonthResData ? availableNextMonthResData : []
                }
                getResData={getResData}
                resourceJobData={resourceJobData}
                handleOpenSummaryModal={handleOpenSummaryModal}
                isComplete={isCompelete}
              />
            ) : (
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
            )}
          </Card>
        </Col>
        <Col span={24}>
          <Card title="Resource available by division">
            {isFetchingDivisionResource ? (
              <Space className="laoding-space">
                <Spin size="large" />
              </Space>
            ) : !isEmpty(divisionResourcesData) ? (
              <ResourceDivsionGraph
                divisionResourcesData={divisionResourcesData}
                getResData={getResData}
                resourceJobData={resourceJobData}
                handleOpenSummaryModal={handleOpenSummaryModal}
                isComplete={isCompelete}
              />
            ) : (
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
            )}
          </Card>
        </Col>
        <Col span={24}>
          <Card
            title={
              <div className="skill-title">
                <div>Skills Available</div>
                <div className='title-checkbox'>
                  <Checkbox
                    value="all"
                    onChange={handleCheckSkillCheckBox}>
                    All
                  </Checkbox>
                </div>
              </div>
            }>
            {isFetchingSkills ? (
              <Space className="laoding-space">
                <Spin size="large" />
              </Space>
            ) : !isEmpty(skillData) ? (
              <ResourceSkillGraph
                skillData={skillData}
                getResData={getResData}
                resourceJobData={resourceJobData ? resourceJobData : []}
                handleOpenSummaryModal={handleOpenSummaryModal}
                isComplete={isCompelete}
              />
            ) : (
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

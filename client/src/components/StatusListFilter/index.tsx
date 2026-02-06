import React, { useState } from 'react';
import { Col, Popover, Tag, Tooltip } from 'antd';
import { ArrowsAltOutlined, ShrinkOutlined } from '@ant-design/icons';
interface StatusFilterProps {
  status: any;
  parentStatusFilter?: any;
  setSelectedStatus: (value: any) => void;
}
const statusBoxSize = {
  width:28,
  height: 28,
  borderRadius: 4,
};

interface StatusListProps {
  handleOnClick: (id: string) => void;
  parentStatusFilter?: any[];
  status?: any;
  onClickAction?: () => void;
}

const CreateStatusFilters: React.FC<StatusListProps> = (props) => {
  const { handleOnClick, parentStatusFilter, status, onClickAction } = props;
  const statusList: any[] = [
    <Tag
      style={{
        ...statusBoxSize,
        borderColor: '#000000',
      }}
      color={!parentStatusFilter?.includes('') ? '#000000' : '#ffffff'}
      onClick={() => {
        handleOnClick('');
      }}
    />,
  ];
  const displayCount = status?.totalStatus > 5 ? 5 : status?.totalStatus;
  for (let i = 0; i < displayCount; i++) {
    statusList.push(
      <Tag
        style={{
          ...statusBoxSize,
          borderColor: status?.result[i]?.colorCode,
        }}
        color={
          !parentStatusFilter?.includes(status?.result[i].id)
            ? status?.result[i]?.colorCode
            : '#ffffff'
        }
        onClick={() => {
          handleOnClick(status?.result[i].id);
        }}
      />
    );
  }
  statusList.push(
    <Tooltip title ="Expand">
      <Tag
        style={{
          ...statusBoxSize,
          border: "none",
          backgroundColor: "#F1F3F6",
          padding: '2px 2px',
          borderRadius: 4,
        }}
        onClick={onClickAction}>
        <ArrowsAltOutlined style={{ fontSize: '25px', verticalAlign: 'baseline', color: "#788195" }} />
      </Tag>
    </Tooltip>
  );
  return <>{statusList}</>;
};

const CreateAllStatusFilter: React.FC<StatusListProps> = (props) => {
  const { handleOnClick, parentStatusFilter, status, onClickAction } = props;
  const statusList: any[] = [
    <Tag
      style={{
        ...statusBoxSize,
        borderColor: '#000000',
      }}
      color={!parentStatusFilter?.includes('') ? '#000000' : '#ffffff'}
      onClick={() => {
        handleOnClick('');
      }}
    />,
  ];
  for (let i = 0; i < status?.totalStatus; i++) {
    statusList.push(
      <Tag
        style={{
          ...statusBoxSize,
          borderColor: status?.result[i]?.colorCode,
        }}
        color={
          !parentStatusFilter?.includes(status?.result[i].id)
            ? status?.result[i]?.colorCode
            : '#ffffff'
        }
        onClick={() => {
          handleOnClick(status?.result[i].id);
        }}
      />
    );
  }
  statusList.push(
    <Tooltip title="Collapse">
      <Tag
      style={{
        ...statusBoxSize,
        border: "none",
        backgroundColor: "#F1F3F6",
        padding: '2px 2px',
        lineHeight: '32px',
      }}
      onClick={onClickAction}>
      <ShrinkOutlined style={{ fontSize: '25px', verticalAlign: 'baseline', color: "#788195"  }} />
    </Tag>
    </Tooltip>
  );
  return <>{statusList}</>;
};
const StatusListFilter: React.FC<StatusFilterProps> = (props) => {
  const { status, parentStatusFilter, setSelectedStatus } = props;
  const [showAll, setShowAll] = useState<boolean>(false);

  const handleClickExpand = () => {
    setShowAll(true);
  };

  const handleCollaps = () => {
    setShowAll(false);
  };

  const handleOnClick = (id: string) => {
    if (parentStatusFilter?.includes(id)) {
      parentStatusFilter.splice(parentStatusFilter.indexOf(id), 1);
    } else {
      parentStatusFilter?.push(id);
    }
    setSelectedStatus([...parentStatusFilter, parentStatusFilter]);
  };

  return (
    <Col
      span={24}
      style={{ display: showAll ? 'inline' : 'flex', justifyContent: 'center' }}>
      {!showAll && (
        <div style={{ paddingBottom: 10, paddingTop: 10}}>
          <CreateStatusFilters
            handleOnClick={handleOnClick}
            parentStatusFilter={parentStatusFilter}
            status={status}
            onClickAction={handleClickExpand}
          />
        </div>
      )}
      <Popover
        title="Filter by Status"
        visible={showAll}
        placement="topRight"
        onVisibleChange={() => {
          setShowAll(false);
        }}
        content={
          <div style={{ maxWidth: 300, width: 300 }}>
            <CreateAllStatusFilter
              handleOnClick={handleOnClick}
              parentStatusFilter={parentStatusFilter}
              status={status}
              onClickAction={handleCollaps}
            />
          </div>
        }
      />
    </Col>
  );
};

export default StatusListFilter;

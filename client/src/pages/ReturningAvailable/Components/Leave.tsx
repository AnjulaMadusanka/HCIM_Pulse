import React from 'react';
import { Card, Alert, List, Typography, Row, Col } from 'antd';
import { useAccess, Access } from 'umi';
import VirtualList from 'rc-virtual-list';

import type { Dispatch } from 'umi';
import moment from 'moment';

type LeaveCardProps = {
  dispatch?: Dispatch;
  loading?: boolean;
  leaves: any[];
  handleSummayModalOpen: any;
};
const { Text } = Typography;

const LeaveCard: React.FC<LeaveCardProps> = (props) => {
  const { leaves, handleSummayModalOpen } = props;
  const access = useAccess();

  return (
    <>
      <Access
        accessible={access.canViewReturningAvailable}
        fallback={<Alert message="Access Denied" banner />}>
        <Card
          title={<Text style={{ fontSize: '15px', color: '#474747' }}>Leave</Text>}
          bodyStyle={{ padding: '14px' }}>
          <List size="default">
            <VirtualList
              data={leaves}
              height={394}
              itemHeight={1}
              itemKey="id"
              // onScroll={onScroll}
            >
              {(item) =>(
                  <List.Item
                    onClick={() => handleSummayModalOpen(item?.resource?.id)}
                    key={item.id}
                    style={{
                      backgroundColor: '#ebb5f8',
                      color: '#000000',
                      border: '1px solid rgba(0, 0, 0, 0.2)',
                      borderRadius: '3px',
                      padding: '5px',
                      margin: '2px',
                      cursor: 'pointer',
                    }}>
                    <Row style={{ height: 'fit-content' }}>
                      <Col span={24}>
                        <Text style={{ width: '100%', color: '#8c26a0' }}>
                          {item?.resource?.name} ({item?.resource?.level?.shortName})
                        </Text>
                      </Col>
                      <Col span={24}>
                        <Text strong style={{ fontSize: '12px', color: '#2826a0' }}>
                          {moment.unix(item?.startDate).format('Do MMM YYYY')} -{' '}
                          {moment.unix(item?.endDate).format('Do MMM YYYY')} (
                          {Math.round(item.totalDays)})
                        </Text>
                      </Col>
                    </Row>
                  </List.Item>
                )
              }
            </VirtualList>
          </List>
        </Card>
      </Access>
    </>
  );
};

export default LeaveCard;

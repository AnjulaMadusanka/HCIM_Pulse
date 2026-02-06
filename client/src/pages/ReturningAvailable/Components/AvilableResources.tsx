import React, { useState } from 'react';
import {
  Card,
  Alert,
  Input,
  List,
  Typography,
  Row,
  Col,
  Tooltip,
  Space,
  Badge,
} from 'antd';
import { useAccess, Access } from 'umi';
import VirtualList from 'rc-virtual-list';

import type { Dispatch } from 'umi';
import moment from 'moment';
import StatusLegend from '@/components/StatusLegend';
import StatusListFilter from '@/components/StatusListFilter';
import { trim } from 'lodash';
import { convertTimeUnixToCompanyTimezone } from '@/utils/utils';

type LeaveCardProps = {
  dispatch: Dispatch;
  loading?: boolean;
  availableResources: any[];
  handleSummayModalOpen: any;
  statusList?: any;
};

const { Search } = Input;
const { Text } = Typography;

const LeaveCard: React.FC<LeaveCardProps> = (props) => {
  const [keywords, setKeywords] = useState('');
  const { availableResources, dispatch, handleSummayModalOpen, statusList } = props;
  const [selectedStatus, setSelectedStatus] = useState<Array<any>>([]);
  const access = useAccess();
  const onSearch = (value: string) => {
    setTimeout(() => {
      setKeywords(value);
    }, 1000);
    dispatch({
      type: 'resource/fetchAvailableResources',
      payload: {
        from: moment().startOf('days').unix(),
        to: moment().add(60, 'days').unix(),
        keywords: value,
      },
    });
  };
  return (
    <>
      <Access
        accessible={access.canViewReturningAvailable}
        fallback={<Alert message="Access Denied" banner />}>
        <Card
          title={
            <Space>
              <Text style={{ fontSize: '15px', color: '#474747' }}>
                Available Resources
              </Text>
              <Space style={{ paddingTop: '2px' }}>
                <StatusLegend statusList={statusList} placement="rightBottom" />
              </Space>
            </Space>
          }>
          <Row gutter={[0, 8]}>
            <Col span={24}>
              <Search
                placeholder="Search Resources"
                defaultValue={keywords}
                allowClear
                onSearch={onSearch}
                style={{ width: '100%', fontSize: '12px' }}
                onChange={(e) => {
                  onSearch(e?.target.value ? e?.target.value : '');
                }}
              />
            </Col>
            <Col span={24}>
              <StatusListFilter
                status={statusList}
                parentStatusFilter={selectedStatus}
                setSelectedStatus={setSelectedStatus}
              />
            </Col>
          </Row>
          <List size="default">
            <VirtualList
              data={availableResources
                ?.map((resource: any) => {
                  const upcomingJobs: any =
                    resource?.jobs
                      .filter(
                        (job: any) => job.startDate >= moment().startOf('days').unix()
                      )
                      .sort((a: any, b: any) => a?.startDate - b?.startDate) || [];
                  return {
                    ...resource,
                    statusColor: upcomingJobs[0]?.status?.colorCode || null,
                    statusId: upcomingJobs[0]?.status?.id || '',
                  };
                })
                .filter(
                  (resource: any) =>
                    resource?.isAvailable && !selectedStatus.includes(resource.statusId)
                )}
              height={500}
              itemHeight={1}
              itemKey="id"
              // onScroll={onScroll}
            >
              {(item) => {
                return (
                  <div style={{ width: '96%' }}>
                    {item?.isNewResource ? (
                      <Badge.Ribbon text="NEW" color="orange">
                        <List.Item
                          key={item.id}
                          onClick={() => handleSummayModalOpen(item.id)}
                          style={{
                            backgroundColor: item?.statusColor ? '#ffffff' : '#e3e3e3',
                            color: '#000000',
                            border: '1px solid rgba(0, 0, 0, 0.2)',
                            borderLeft: '6px solid',
                            borderColor: item?.statusColor || '#00000',
                            borderRadius: '3px',
                            padding: '5px',
                            margin: '2px',
                            cursor: 'pointer',
                          }}>
                          <Row style={{ height: 'fit-content', width: '100%' }}>
                            <Col span={24}>
                              <div>
                                {item?.name} (
                                <Tooltip title={item?.level?.name}>
                                  {item?.level?.shortName}
                                </Tooltip>
                                )
                                {trim(item?.location).length !== 0 ? (
                                  <Tooltip title={item?.location}>
                                    {' '}
                                    <Text ellipsis style={{ maxWidth: '110px' }}>
                                      - {item?.location}
                                    </Text>
                                  </Tooltip>
                                ) : (
                                  <></>
                                )}
                              </div>
                            </Col>
                            <Col span={24}>
                              <Row>
                                <Col
                                  lg={{ span: 18 }}
                                  md={{ span: 24 }}
                                  sm={{ span: 24 }}>
                                  <div style={{ fontSize: '12px' }}>Available</div>
                                </Col>
                                {item?.contractStartDate ? (
                                  <Col
                                    lg={{ span: 6 }}
                                    md={{ span: 24 }}
                                    sm={{ span: 24 }}>
                                    <div>
                                      {convertTimeUnixToCompanyTimezone(
                                        item?.contractStartDate,
                                        'DD MMM YYYY'
                                      )}
                                    </div>
                                  </Col>
                                ) : (
                                  <></>
                                )}
                              </Row>
                            </Col>
                          </Row>
                        </List.Item>
                      </Badge.Ribbon>
                    ) : (
                      <List.Item
                        key={item.id}
                        onClick={() => handleSummayModalOpen(item.id)}
                        style={{
                          backgroundColor: item?.statusColor ? '#ffffff' : '#e3e3e3',
                          color: '#000000',
                          border: '1px solid rgba(0, 0, 0, 0.2)',
                          borderLeft: '6px solid',
                          borderColor: item?.statusColor || '#00000',
                          borderRadius: '3px',
                          padding: '5px',
                          margin: '2px',
                          cursor: 'pointer',
                        }}>
                        <Row style={{ height: 'fit-content' }}>
                          <Col span={24}>
                            <div>
                              {item?.name} (
                              <Tooltip title={item?.level?.name}>
                                {item?.level?.shortName}
                              </Tooltip>
                              )
                              {trim(item?.location).length !== 0 ? (
                                <Tooltip title={item?.location}>
                                  {' '}
                                  <Text ellipsis style={{ maxWidth: '110px' }}>
                                    - {item?.location}
                                  </Text>
                                </Tooltip>
                              ) : (
                                <></>
                              )}
                            </div>
                          </Col>
                          <Col span={24}>
                            <Text style={{ fontSize: '12px' }}>Available</Text>
                          </Col>
                        </Row>
                      </List.Item>
                    )}
                  </div>
                );
              }}
            </VirtualList>
          </List>
        </Card>
      </Access>
    </>
  );
};

export default LeaveCard;

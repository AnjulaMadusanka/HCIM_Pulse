import React, { useState } from 'react';
import { Card, Col, Modal, Row, Typography } from 'antd';
import ProForm, { ProFormDateRangePicker, ProFormSelect } from '@ant-design/pro-form';
import { CheckCircleFilled, ExportOutlined } from '@ant-design/icons';
import moment from 'moment';
import ReportExport from '@/components/ReportExport';
import { exportReport } from '@/services/report';
import './audit.less';

const { Paragraph } = Typography;
const DATE_RANGE: any[] = [
  { label: 'Today', value: 'today' },
  { label: 'Yesterday', value: 'yesterday' },
  { label: 'Last 7 Days', value: 'last_week' },
  { label: 'Last 30 Days', value: 'last_month' },
  { label: 'Custom', value: 'custom' },
];
const REPORT_TYPE: any[] = [
  { label: 'All Resources', value: 'all_resources' },
  { label: 'Pipeline', value: 'pipeline' },
];

const AuditTrail: React.FC = () => {
  const [rangeType, setRangeType] = useState<string>('today');
  const [customeRange, setCustomeRange] = useState<any>({
    startDate: moment().startOf('day').unix(),
    endDate: moment().endOf('days').unix(),
  });
  const [isCustome, setIsCustome] = useState<boolean>(false);
  const [reportType, setReportType] = useState<string>('all_resources');
  const [openExportModal, setOpenExportModal] = useState<boolean>(false);
  const [success, setSuccess] = useState<boolean>(false);

  const handleExportAuditTrail = async (values: any) => {
    let dateRange: any;
    if (rangeType === 'today') {
      dateRange = {
        startDate: moment().startOf('day').unix(),
        endDate: moment().endOf('day').unix(),
      };
    } else if (rangeType === 'yesterday') {
      dateRange = {
        startDate: moment().subtract(1, 'days').startOf('day').unix(),
        endDate: moment().subtract(1, 'days').endOf('day').unix(),
      };
    } else if (rangeType === 'last_week') {
      dateRange = {
        startDate: moment().subtract(7, 'days').startOf('day').unix(),
        endDate: moment().endOf('day').unix(),
      };
    } else if (rangeType === 'last_month') {
      dateRange = {
        startDate: moment().subtract(30, 'days').startOf('day').unix(),
        endDate: moment().endOf('day').unix(),
      };
    } else if (rangeType === 'custom') {
      dateRange = {
        startDate: customeRange?.startDate,
        endDate: customeRange?.endDate,
      };
    };

    let data = { ...values, dateRange };
    let queryOptions = {
      type: reportType,
      currentDate: moment().unix(),
    };
    setOpenExportModal(false);
    const response = await exportReport(data, queryOptions);
    if (response?.status === 201) {
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
      }, 2000);
    }
  };
  return (
    <>
      <Card title={'Audit Trail'} style={{ width: '100%' }}>
        <Row style={{ display: 'flex', flexDirection: 'column' }}>
          <Col span={24}>
            <Typography>
              <Paragraph style={{ fontWeight: 400 }}>
                To download the audit trail please select a date range and a report type
                as prefferd. Please note that it may take some time to download the file
                depending on the data set.
              </Paragraph>
            </Typography>
          </Col>
          <ProForm
            submitter={{
              searchConfig: {
                submitText: 'Export Audit Trail',
              },
              resetButtonProps: false,
              submitButtonProps: {
                icon: <ExportOutlined />,
              },
            }}
            onFinish={() => {
              setOpenExportModal(true);
              return Promise.resolve();
            }}>
            <Row gutter={[16, 16]} style={{ display: 'flex', flexDirection: 'row' }}>
              <Col>
                <ProFormSelect
                  name={'dateRange'}
                  width={170}
                  placeholder={'Date Range'}
                  fieldProps={{
                    // defaultValue: DATE_RANGE[0],
                    onSelect: (value: any) => {
                      if (value !== 'custom') {
                        setRangeType(value);
                        setIsCustome(false);
                      } else {
                        setIsCustome(true);
                        setRangeType('custom');
                      }
                    },
                  }}
                  options={DATE_RANGE}
                  formItemProps={{
                    rules: [
                      {
                        required: true,
                        message: 'Date Range is mandatory',
                      },
                    ],
                  }}
                />
              </Col>
              {isCustome && (
                <Col>
                  <ProFormDateRangePicker
                    name={'custome_range'}
                    placeholder={['Start Date', 'End Date']}
                    fieldProps={{
                      onChange: (value: any) => {
                        const unixRange = {
                          startDate: moment(value[0]).startOf('day').unix(),
                          endDate: moment(value[1]).endOf('day').unix(),
                        };
                        setCustomeRange(unixRange);
                      },
                    }}
                    formItemProps={{
                      rules: [
                        {
                          required: true,
                          message: 'Start Date & End Date are mandatory',
                        },
                      ],
                    }}
                  />
                </Col>
              )}
              <Col>
                <ProFormSelect
                  name={'type'}
                  placeholder={'Report Type'}
                  fieldProps={{
                    // defaultValue: REPORT_TYPE[0],
                    onSelect: (value: any) => {
                      setReportType(value);
                    },
                  }}
                  options={REPORT_TYPE}
                  formItemProps={{
                    rules: [
                      {
                        required: true,
                        message: 'Report Type is mandatory',
                      },
                    ],
                  }}
                />
              </Col>
            </Row>
          </ProForm>
        </Row>
      </Card>
      <ReportExport
        visible={openExportModal}
        title="Export Audit Trail"
        subTitle="Enter an email address to which you want the audit trail to be sent"
        onCancle={() => setOpenExportModal(false)}
        onOk={() => setOpenExportModal(false)}
        handleExport={handleExportAuditTrail}
      />
      <Modal visible={success} footer={null} closable={false} style={{ top: 260 }}>
        <div className="success-modal-container">
          <CheckCircleFilled className="check-circle-icon" />
          <div className="success-message-container">
            The Audit Trail is sent successfully
          </div>
        </div>
      </Modal>
    </>
  );
};

export default AuditTrail;

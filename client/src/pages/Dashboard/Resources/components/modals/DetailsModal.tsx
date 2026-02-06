import React from 'react';
import { Modal, Card, Row, Col, Typography } from 'antd';
import moment from 'moment';
import 'moment/locale/es';
moment.locale('en');

interface ModalProps {
  visible: boolean;
  onOk: () => void;
  onCancle: () => void;
  modalHeadingData: any;
  resourceJobData: any;
  handleOpenSummaryModal: any;
  isCompleted: boolean;
}
export const DetailsModal: React.FC<ModalProps> = (props) => {
  const {
    visible,
    onCancle,
    onOk,
    modalHeadingData,
    resourceJobData,
    handleOpenSummaryModal,
    isCompleted
  } = props;
  const { Text } = Typography;

  return (
    <>
      {isCompleted && (
        <Modal
        title={`Available Resources in ${
          modalHeadingData[0].title ? modalHeadingData[0].title : ''
        } - ${modalHeadingData[0].value ? modalHeadingData[0].value : 0}`}
        visible={visible}
        onOk={onOk}
        onCancel={onCancle}
        footer={null}
        width={1000}>
        <div
          style={{
            maxHeight: '46vh',
            overflowY: 'auto',
          }}>
          {resourceJobData.map((resource: any) => {
            return resource.isAvailable ? (
              <Card
                onClick={() => {
                  handleOpenSummaryModal(resource.id);
                }}
                style={{
                  borderRadius: 5,
                  marginBottom: 10,
                  borderLeftWidth: '5px',
                  borderLeftColor: `#595959`,
                  cursor:"pointer",
                }}>
                <Row>
                  <Col span={10}>
                    <Text
                      style={{
                        fontWeight: 400,
                        fontSize: '18px',
                      }}>
                      {resource.name} ({resource.levelName})
                    </Text>
                  </Col>
                  <Col span={10}>
                    <Text>Available</Text>
                  </Col>
                </Row>
              </Card>
            ) : (
              <Card
                onClick={() => {
                  handleOpenSummaryModal(resource.id);
                }}
                style={{
                  borderRadius: 5,
                  marginBottom: 10,
                  borderLeftWidth: '5px',
                  borderLeftColor: resource.statusColor,
                  cursor:"pointer",
                }}>
                <Row>
                  <Col span={10}>
                    <Text
                      style={{
                        fontWeight: 400,
                        fontSize: '18px',
                      }}>
                      {resource.name} ({resource.levelName})
                    </Text>
                  </Col>
                  <Col span={10}>
                    Next: {moment.unix(resource.startDate).format('Do MMM YYYY')}{' '}
                    {resource.statusName} at {resource.clientName}
                  </Col>
                  <Col span={4}>
                    <Text>RP: {resource.returnPercentage}%</Text>
                  </Col>
                </Row>
              </Card>
            );
          })}
        </div>
      </Modal>
      )}
    </>
  );
};

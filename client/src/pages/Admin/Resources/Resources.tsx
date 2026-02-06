import { SelectOutlined } from '@ant-design/icons';
import { Alert, Button, Card, Col, Row, Space, Typography, Upload } from 'antd';
import Paragraph from 'antd/lib/typography/Paragraph';
import { useState } from 'react';
import { Access, connect, Dispatch, useAccess } from 'umi';

type IResourceBulkUpload = {
  uploadResult: any;
  dispatch: Dispatch;
};

const Resource: React.FC<IResourceBulkUpload> = ({ dispatch }) => {
  const access = useAccess();
  const { Text } = Typography;

  const [isLoading, setIsLoading] = useState(false);
  const [uploadResult, setUploadResult] = useState<any>({});

  const uploadFile = (params: any) => {
    const { file } = params;
    const formData = new FormData();
    formData.append('file', file);

    setIsLoading(true);
    dispatch({
      type: 'resource/resourceBulkUpload',
      payload: { data: formData },
      onComplete: async (data: any) => {
        setIsLoading(false);
        setUploadResult(data);
      },
    });
  };

  return (
    <Access
      accessible={access.canViewResources}
      fallback={<Alert message="Access Denied" banner />}>
      <Row>
        <Col span={24}>
          <Card
            title="Bulk upload resources"
            bordered={false}
            headStyle={{
              fontSize: '16pt',
            }}>
            <Space size="middle" direction="vertical">
              <Upload
                name="upload"
                accept=".csv"
                customRequest={uploadFile}
                showUploadList={false}>
                <Button type="primary" loading={isLoading} icon={<SelectOutlined />}>
                  Upload
                </Button>
              </Upload>
              <Typography>
                <Paragraph>
                  CSV file column format should be name, division, level (short name),
                  recruitment date and skills. See following example data: <br />
                  <strong>
                    Jim Anderson,Functional,E1,2019/04/12,C#-Java-Test Automation-DevOps
                  </strong>
                  <br />
                  <Text>
                    Note: skills should be separate using dashes
                    <br />
                  </Text>
                  <Text style={{ paddingLeft: '5%' }}>
                    spaces should not be added between columns
                  </Text>
                </Paragraph>
              </Typography>
            </Space>
          </Card>

          {uploadResult?.data?.hasErrors == true && (
            <>
              {uploadResult?.data?.addedResourceCount > 0 && (
                <div
                  style={{
                    width: '100%',
                    borderColor: '#6DC77B',
                    backgroundColor: '#99FFA4',
                    marginTop: 24,
                    padding: '24px 24px 9px',
                  }}>
                  <Paragraph>
                    {uploadResult?.data?.addedResourceCount === 1
                      ? `1 record was successfully added from the CSV file`
                      : `${uploadResult?.data?.addedResourceCount} records were successfully added from the CSV file`}
                  </Paragraph>
                </div>
              )}
              <div className="ant-alert-error" style={{ padding: 24, marginTop: 24 }}>
                <Typography>
                  <h5>Errors</h5>
                  <Paragraph>
                    Please fix the following errors before upload the CSV file.
                  </Paragraph>
                </Typography>
              </div>
              {uploadResult?.data?.validationErrors.length > 0 && (
                <div style={{ padding: 24, marginTop: 24, background: '#fff' }}>
                  <Typography>
                    <h5>Validation Errors</h5>
                    {uploadResult?.data?.validationErrors.map((error: string) => {
                      return <div>{error}</div>;
                    })}
                  </Typography>
                </div>
              )}

              {uploadResult?.data?.duplicatsInDb.length > 0 && (
                <div style={{ padding: 24, marginTop: 24, background: '#fff' }}>
                  <Typography>
                    <h5>Duplicate Resource in Database</h5>
                    {uploadResult?.data?.duplicatsInDb.map((error: string) => {
                      return <div>{error}</div>;
                    })}
                  </Typography>
                </div>
              )}

              {uploadResult?.data?.duplicatsInFile.length > 0 && (
                <div style={{ padding: 24, marginTop: 24, background: '#fff' }}>
                  <Typography>
                    <h5>Duplicate Resources In CSV file</h5>
                    {uploadResult?.data?.duplicatsInFile.map((error: string) => {
                      return <div>{error}</div>;
                    })}
                  </Typography>
                </div>
              )}
            </>
          )}
        </Col>
      </Row>
    </Access>
  );
};

export default connect(() => {
  return {};
})(Resource);

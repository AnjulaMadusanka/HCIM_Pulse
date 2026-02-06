/**
 * report export modal 
 * created by - anjula madusanka
 */
import React, { useState } from 'react';
import ProForm, { ModalForm, ProFormText } from '@ant-design/pro-form';
import { Form } from 'antd';

interface ReportExportModalProps {
  title: string;
  subTitle?: string;
  visible: boolean;
  onOk: () => void;
  onCancle: () => void;
  handleExport: (data: any) => void;
}
const ReportExportModal: React.FC<ReportExportModalProps> = (props) => {
  const { title, subTitle, visible, onOk, onCancle, handleExport } = props;
  const [form] = Form.useForm();
  const [disable, setDisable] = useState<boolean>(true);

  const handleFormChange = (values: any) => {
    if(values[0].errors?.length > 0) {
      setDisable(true);
    } else {
      setDisable(false)
    }
  }

  return (
    <ModalForm
      title={title}
      visible={visible}
      width={500}
      modalProps={{
        onOk: () => {
          onOk();
        },
        onCancel: () => {
          onCancle();
          form.resetFields();
        },
        okText: 'Send Report',
        destroyOnClose: true,
      }}
      submitter={{
        submitButtonProps: {
          disabled: disable
        }
      }}
      onFieldsChange={handleFormChange}
      onFinish={(values: any) => {
        handleExport(values);
        form.resetFields();
        return Promise.resolve();
      }}>
      {subTitle && (
        <div style={{paddingBottom: 15}}>{subTitle}</div>
      )}
      <ProForm.Group>
        <ProFormText
          label="Email"
          name={'email'}
          width="lg"
          placeholder={"Email"}
          fieldProps={{
            autoFocus: false,
          }}
          rules={[
            {
              required: true,
              message: 'Email is mandatory',
            },
            {
              type: 'email',
              message: 'Invalid email address',
            }
          ]}
        />
      </ProForm.Group>
    </ModalForm>
  );
};

export default ReportExportModal;

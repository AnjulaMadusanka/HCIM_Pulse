import React from 'react';
import { Form } from 'antd';
import { ModalForm, ProFormText } from '@ant-design/pro-form';
import { useIntl } from 'umi';

interface IUserModalProps {
  visible: boolean;
  onOk: () => void;
  onCancel: () => void;
  handleSubmit: (saveData: any) => void;
  isCreatingOrUpdating: boolean;
}

const DivisionModal: React.FC<IUserModalProps> = (props) => {
  const { visible, onCancel, handleSubmit, isCreatingOrUpdating } = props;
  const intl = useIntl();
  const [form] = Form.useForm();

  return (
    <ModalForm
      title="Create New Division"
      visible={visible}
      form={form}
      modalProps={{
        onCancel: () => {
          onCancel();
          form.resetFields();
        },
      }}
      width={500}
      submitter={{
        searchConfig: {
          resetText: 'Cancel',
          submitText: 'Save',
        },
        submitButtonProps: {
          size: 'middle',
          loading: isCreatingOrUpdating,
        },
        resetButtonProps: {
          onClick: () => {
            onCancel();
            form.resetFields();
          },
        },
      }}
      onFinish={(values: any) => {
        handleSubmit(values);
        form.resetFields();
        return Promise.resolve();
      }}>
      <ProFormText
        name="name"
        label="Division Name"
        width="lg"
        placeholder={intl.formatMessage({
          id: `admin.divsions.name.placeholder`,
          defaultMessage: 'Division Name',
        })}
        rules={[
          {
            required: true,
            message: 'Division name is mandatory',
          },
        ]}
      />
    </ModalForm>
  );
};

export default DivisionModal;

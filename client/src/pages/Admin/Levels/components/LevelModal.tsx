import React, { useEffect } from 'react';
import { Form } from 'antd';
import ProForm, { ModalForm, ProFormText } from '@ant-design/pro-form';
import { useIntl } from 'umi';

interface LevelModalProps {
  visible: boolean;
  onCancel: () => void;
  onOk: () => void;
  handleSubmit: (values: any) => void;
  level: any;
  isCreatingOrUpdating: boolean;
}

export const LevelModal: React.FC<LevelModalProps> = (props) => {
  const { visible, onCancel, onOk, handleSubmit, level, isCreatingOrUpdating } = props;

  const intl = useIntl();
  const [form] = Form.useForm();

  useEffect(() => {
    form.setFieldsValue({
      levelName: level && level.levelName,
      shortName: level && level.shortName,
    });
  }, [level, form]);

  return (
    <ModalForm
      title={level && level.key ? 'Edit Level' : 'Create New Level'}
      visible={visible}
      width={500}
      form={form}
      modalProps={{
        destroyOnClose: true,
        onCancel: () => {
          onCancel();
          form.resetFields();
        },
        onOk: onOk,
      }}
      submitter={{
        searchConfig: {
          resetText: 'Cancel',
          submitText: level && level.key ? 'Update' : 'Save',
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
      <ProForm.Group>
        <ProFormText
          name="levelName"
          label="Level Name"
          width="lg"
          initialValue={level.levelName}
          placeholder={intl.formatMessage({
            id: `admin.levels.levelName.placeholder`,
            defaultMessage: 'Level Name',
          })}
          rules={[
            {
              required: true,
              message: 'Level name is mandatory.',
            },
            {
              type: 'string',
            },
          ]}
        />
      </ProForm.Group>
      <ProForm.Group>
        <ProFormText
          name="shortName"
          label="Short Name"
          width="lg"
          initialValue={level.shortName}
          placeholder={intl.formatMessage({
            id: `admin.levels.shortName.placeholder`,
            defaultMessage: 'Short Name',
          })}
          rules={[
            {
              required: true,
              message: 'Short name is mandatory.',
            },
            {
              type: 'string',
            },
            {
              max: 4,
              message: 'Maximum character limit is 4',
            },
          ]}
        />
      </ProForm.Group>
    </ModalForm>
  );
};

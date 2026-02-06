import React, { useEffect } from 'react';
import { Form } from 'antd';
import { ModalForm, ProFormText } from '@ant-design/pro-form';
import { useIntl } from 'umi';

interface SkillModalProps {
  visible: boolean;
  onCancel: () => void;
  onOk: () => void;
  handleSubmit: (values: any) => void;
  skill: any;
  isCreatingOrUpdating: boolean;
}

export const SkillModal: React.FC<SkillModalProps> = (props) => {
  const { visible, onCancel, onOk, handleSubmit, skill, isCreatingOrUpdating } = props;

  const intl = useIntl();
  const [form] = Form.useForm();

  useEffect(() => {
    form.setFieldsValue({
      skillName: skill && skill.skillName,
    });
  }, [skill, form]);
  return (
    <ModalForm
      title={skill && skill.key ? 'Edit Skill' : 'Create New Skill'}
      visible={visible}
      width={500}
      modalProps={{
        onCancel: () => {
          onCancel();
        },
        onOk: onOk,
        destroyOnClose: true,
      }}
      submitter={{
        searchConfig: {
          resetText: 'Cancel',
          submitText: skill && skill.key ? 'Update' : 'Save',
        },
        submitButtonProps: {
          size: 'middle',
          loading: isCreatingOrUpdating,
        },
        resetButtonProps: {
          onClick: () => {
            onCancel();
          },
        },
      }}
      onFinish={(values: any) => {
        handleSubmit(values);
        form.resetFields();
        return Promise.resolve();
      }}>
      <ProFormText
        name="skillName"
        label="Skill Name"
        width="lg"
        initialValue={skill.skillName}
        placeholder={intl.formatMessage({
          id: `admin.skills.skillName.placeholder`,
          defaultMessage: 'Skill Name',
        })}
        rules={[
          {
            required: true,
            message: 'Skill name is mandatory.',
          },
          {
            type: 'string',
          },
        ]}
      />
    </ModalForm>
  );
};

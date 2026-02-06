import React, { useRef, useEffect } from 'react';
import ProForm, {
  ModalForm,
  ProFormText,
  ProFormTextArea,
  ProFormRadio,
  ProFormCheckbox,
} from '@ant-design/pro-form';
import { Button, FormInstance } from 'antd';
import { startCase, toLower } from 'lodash';

interface IUserModalProps {
  isLoadingCreateOrUpdate: boolean;
  visible: boolean;
  onOk: () => void;
  onCancel: () => void;
  handleSubmit: (saveData: any) => void;
  currentRoleData?: any;
}

const RoleModal: React.FC<IUserModalProps> = ({
  visible,
  onCancel,
  handleSubmit,
  currentRoleData,
  isLoadingCreateOrUpdate,
}) => {
  const formRef = useRef<FormInstance>();
  useEffect(() => {
    formRef?.current?.setFieldsValue({
      name: startCase(toLower(currentRoleData?.name)),
      description: currentRoleData?.description,
    });
  }, [currentRoleData, formRef]);
  return (
    <ModalForm
      title={currentRoleData?.id ? `Update  Role ` : `Create New  Role`}
      width={360}
      visible={visible}
      formRef={formRef}
      modalProps={{
        destroyOnClose: true,
        onCancel: () => {
          onCancel();
        },
      }}
      initialValues={{
        assignable: [''],
      }}
      submitter={{
        render: (props, defaultDoms) => {
          return [
            ...defaultDoms,
            <>
              <Button
                key="extra-reset"
                disabled={isLoadingCreateOrUpdate}
                onClick={() => {
                  props.reset();
                }}>
                Reset
              </Button>
              <Button
                loading={isLoadingCreateOrUpdate}
                type="primary"
                key="Save"
                onClick={() => {
                  props.submit();
                }}>
                {isLoadingCreateOrUpdate ? '' : currentRoleData?.id ? 'Update' : 'Create'}
              </Button>
            </>,
          ];
        },
        submitButtonProps: {
          style: {
            display: 'none',
          },
        },
        resetButtonProps: {
          style: {
            display: 'none',
          },
        },
      }}
      onFinish={async ({ type, description, name, assignable }) => {
        const finalValue = {
          description,
          name,
          type,
        };
        await handleSubmit(finalValue);
        return true;
      }}>
      <ProFormText
        width="md"
        placeholder="Name"
        rules={[
          {
            required: true,
            message: 'Please enter  name',
            whitespace: true,
          },
          {
            max: 100,
            message: 'Name must be up to 100 characters',
          },
        ]}
        name="name"
        label="Name"
      />
      <ProFormTextArea
        width="md"
        placeholder="Description"
        rules={[
          {
            required: true,
            message: 'Please enter  description',
            whitespace: true,
          },
          {
            max: 100,
            message: 'Description must be up to 100 characters',
          },
        ]}
        name="description"
        label="Description"
      />
    </ModalForm>
  );
};

export default RoleModal;

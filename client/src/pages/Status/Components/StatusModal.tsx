import React, { useEffect } from 'react';
import { Form } from 'antd';
import ProForm, {
  ProFormText,
  ModalForm,
} from '@ant-design/pro-form';
// import { useIntl, useAccess } from 'umi';
import { getSession } from '@/session/auth';
import { useState } from 'react';

import type { Dispatch } from 'umi';
// import { SketchPicker } from 'react-color';

interface IUserModalProps {
  loading?: boolean;
  visible: boolean;
  onOk: () => void;
  onCancel: () => void;
  status: any;
  handleSubmit: (saveData: any) => void;
  dispatch: Dispatch;
  isCreatingOrUpdating: boolean;
}

const UserModal: React.FC<IUserModalProps> = (props) => {
  const {
    visible,
    onOk,
    onCancel,
    loading,
    status,
    handleSubmit,
    dispatch,
    isCreatingOrUpdating,
  } = props;
  const [form] = Form.useForm();
  const { permissionData } = getSession();
  const [isAllowedAccess, setIsAllowAccess] = useState(true);
  const [color, setColor] = useState('');
  const hexDecRegExp = new RegExp(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/);

  // const access = useAccess();

  useEffect(() => {
    form.setFieldsValue({
      name: status && status.name,
      year: status && status.year,
      month: status && status.month,
      status: status && status.status,
    });
  }, [status, form]);

  return (
    // <Modal
    //   title={status && status.id ? 'Edit Status' : 'Create New Status'}
    //   visible={visible}
    //   onOk={onOk}
    //   onCancel={() => {
    //     form.resetFields();
    //     onCancel();
    //     setSelectedDivision('');
    //     setIsAllowAccess(false);
    //   }}
    //   width={500}
    //   footer={null}
    //   destroyOnClose={true}>
    //   <>
    //     {selectedDivision && !isAllowedAccess && (
    //       <>
    //         <Alert
    //           message={`You do not have permission to ${
    //             status.id ? 'update' : 'create'
    //           } an ${startCase(toLower(selectedDivision))} status.`}
    //           type="warning"
    //           showIcon
    //         />
    //         <br />
    //       </>
    //     )}
    <ModalForm
      title={status && status.id ? 'Edit Status' : 'Create New Status'}
      visible={visible}
      width={500}
      modalProps={{
        destroyOnClose: true,
        onOk: onOk,
        onCancel: () => {
          form.resetFields();
          onCancel();
          setIsAllowAccess(false);
        },
        okText: status && status.id ? 'Update' : 'Save',
        okButtonProps: {
          loading: isCreatingOrUpdating,
          disabled: !isAllowedAccess,
          size: 'middle',
        },
      }}
      initialValues={{}}
      form={form}
      // submitter={{
      //   render: (_, dom) => dom.pop(),
      //   searchConfig: {
      //     resetText: 'Reset',
      //     submitText: status && status.id ? 'Update' : 'Save',
      //   },
      //   submitButtonProps: {
      //     loading: isCreatingOrUpdating,
      //     disabled: !isAllowedAccess,
      //     size: 'middle',
      //     // style: {
      //     //   width: '100%',
      //     // },
      //   },
      //   resetButtonProps: {
      //     size: 'middle',
      //   }
      // }}
      onFinish={(values) => {
        handleSubmit(values);
        form.resetFields();
        setIsAllowAccess(false);
        return Promise.resolve();
      }}>
      <ProForm.Group>
        <ProFormText
          // disabled={!isAllowedAccess}
          name="name"
          label="Status"
          initialValue={status.name}
          width="lg"
          placeholder="Status"
          rules={[
            {
              required: true,
              message: 'Status Name is mandatory',
              whitespace: false,
            },
          ]}
        />
      </ProForm.Group>
      <ProForm.Group>
        <ProFormText
          // disabled={!isAllowedAccess}
          name="description"
          label="Description"
          initialValue={status.description}
          width="lg"
          placeholder="Description"
          rules={[
            {
              required: true,
              message: 'Status Description is mandatory',
              whitespace: false,
            },
          ]}
        />
      </ProForm.Group>
      <ProForm.Group>
        <ProFormText
          name="colorCode"
          label="Color Code"
          initialValue={status.colorCode}
          width="lg"
          fieldProps={{
            type: "color",
            defaultValue: "#ffffff",
            style: {height: "41px"},
            allowClear: false,
            onChange: (e) => {
              setColor(e.target.value);
            },
          }}
          rules={[
            {
              required: true,
              message: 'Color Code is mandatory',
              whitespace: false,
            },
          ]}
        />
      </ProForm.Group>
      <br />
    </ModalForm>
  );
};

export default UserModal;

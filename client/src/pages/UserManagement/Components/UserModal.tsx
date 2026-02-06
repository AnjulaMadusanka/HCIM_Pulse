import React, { useEffect } from 'react';
import { Form } from 'antd';
import ProForm, { ProFormText, ProFormSelect, ModalForm } from '@ant-design/pro-form';
import { useIntl } from 'umi';
import { startCase, toLower } from 'lodash';
import { useState } from 'react';

import type { Dispatch } from 'umi';

interface IUserModalProps {
  loading?: boolean;
  roles: any;
  visible: boolean;
  onOk: () => void;
  onCancel: () => void;
  user: any;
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
    roles,
    user,
    handleSubmit,
    dispatch,
    isCreatingOrUpdating,
  } = props;
  const intl = useIntl();
  const [form] = Form.useForm();
  const [isEmailTaken, setEmailTaken] = useState(false);
  const [isEmailTakenMessage, setEmailTakenMessage] = useState('');

  const handleChekEmail = async (e: any) => {
    if (e?.target?.id === 'email') {
      try {
        const { email } = await form.validateFields(['email']);
        dispatch({
          type: 'user/checkUserEmail',
          payload: email,
          onComplete: async (data: any) => {
            setEmailTaken(data?.isAlreadyTaken);
            if (data?.isAlreadyTaken) {
              setEmailTakenMessage(data.message);
              form.setFields([
                {
                  name: ['email'],
                  errors: [data.message],
                },
              ]);
            }
          },
        });
      } catch (errorInfo) {
        console.error('Failed:', errorInfo);
      }
    }
  };

  useEffect(() => {
    form.setFieldsValue({
      firstName: user && user.firstName,
      lastName: user && user.lastName,
      email: user && user.email,
      roleId: user && user.userRole && user.userRole.id,
      status: user?.isActive ? 'active' : 'inactive',
    });
  }, [user, form, roles]);

  const allowedRoles = roles?.map((element: any) => {
    return { value: element.id, label: startCase(toLower(element.name)) };
  });

  return (
    // <Modal
    //   title={user && user.id ? 'Edit User' : 'Create New User'}
    //   visible={visible}
    //   onOk={onOk}
    //   onCancel={() => {
    //     form.resetFields();
    //     onCancel();
    //     setSelectedUserRole('');
    //     setIsAllowAccess(false);
    //   }}
    //   width={500}
    //   footer={null}
    //   destroyOnClose={true}>
    //   <>
    //     {selectedUserRole && !isAllowedAccess && (
    //       <>
    //         <Alert
    //           message={`You do not have permission to ${
    //             user.id ? 'update' : 'create'
    //           } an ${startCase(toLower(selectedUserRole))} user.`}
    //           type="warning"
    //           showIcon
    //         />
    //         <br />
    //       </>
    //     )}
    <ModalForm
      title={user && user.id ? 'Edit User' : 'Create New User'}
      visible={visible}
      width={500}
      initialValues={{}}
      form={form}
      modalProps={{
        destroyOnClose: true,
        onOk: onOk,
        onCancel: () => {
          form.resetFields();
          onCancel();
        },
        okText: user && user.id ? 'Update' : 'Save',
        okButtonProps: {
          loading: isCreatingOrUpdating,
          size: 'middle',
        },
      }}
      // submitter={{
      //   render: (_, dom) => dom.pop(),
      //   searchConfig: {
      //     resetText: 'Reset',
      //     submitText: user && user.id ? 'Update' : 'Submit',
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
      //     style: {
      //       // Hide the reset button
      //       display: 'none',
      //     },
      //   },
      // }}
      onFinish={(values) => {
        if (isEmailTaken) {
          form.setFields([
            {
              name: ['email'],
              errors: [isEmailTakenMessage],
            },
          ]);
        } else {
          if (user?.id) {
            values.isActive = values?.status === 'active' ? true : false;
            delete values.status;
          }
          handleSubmit(values);
          setEmailTakenMessage('');
          form.resetFields();
          return Promise.resolve();
        }
      }}
      onBlur={handleChekEmail}>
      <ProForm.Group>
        <ProFormSelect
          width="lg"
          initialValue={user.roleId}
          options={
            //   roles.map((element: any) => {
            //   return { value: element.id, label: startCase(toLower(element.name)) };
            // })
            allowedRoles
          }
          placeholder={intl.formatMessage({
            id: 'pages.user.role.placeholder',
            defaultMessage: 'Role',
          })}
          name="roleId"
          label="Role"
          rules={[
            {
              required: true,
              message: 'Access Level is mandatory',
            },
          ]}
        />
      </ProForm.Group>
      <ProForm.Group>
        <ProFormText
          name="email"
          label="Email"
          initialValue={user.email}
          width="lg"
          // fieldProps={{
          //   size: 'large',
          // }}
          placeholder={intl.formatMessage({
            id: 'pages.user.email.placeholder',
            defaultMessage: 'Email',
          })}
          rules={[
            {
              required: true,
              message: 'Email is mandatory',
            },
            {
              type: 'email',
            },
            {
              max: 100,
              message: 'Email must be up to 100 characters',
            },
          ]}
        />
      </ProForm.Group>
      <ProForm.Group>
        <ProFormText
          name="firstName"
          label="First Name"
          initialValue={user.firstName}
          width="lg"
          // fieldProps={{
          //   size: 'large',
          // }}
          placeholder={intl.formatMessage({
            id: 'pages.user.firstName.placeholder',
            defaultMessage: 'First Name',
          })}
          rules={[
            {
              required: true,
              message: 'First Name is mandatory',
              whitespace: true,
            },
            {
              min: 3,
              message: 'First name must be contain at least 3 characters',
            },
            {
              max: 25,
              message: 'First name must be up to 25 characters',
            },
          ]}
        />
      </ProForm.Group>
      <ProForm.Group>
        <ProFormText
          name="lastName"
          label="Last Name"
          initialValue={user.lastName}
          width="lg"
          // fieldProps={{
          //   size: 'large',
          // }}
          placeholder="Last Name"
          rules={[
            {
              required: true,
              message: 'Last Name is mandatory',
              whitespace: true,
            },
            {
              min: 3,
              message: 'Last name must be contain at least 3 characters',
            },
            {
              max: 25,
              message: 'Last name must be up to 25 characters',
            },
          ]}
        />
      </ProForm.Group>
      {user?.id && (
        <ProForm.Group>
          <ProFormSelect
            width="lg"
            options={[
              {
                value: 'active',
                label: 'Active',
              },
              {
                value: 'inactive',
                label: 'Inactive',
              },
            ]}
            placeholder="Status"
            rules={[
              {
                required: true,
                message: 'Please select status',
              },
            ]}
            name="status"
            initialValue={user.status}
            label="Status"
          />
        </ProForm.Group>
      )}
      <br />
    </ModalForm>
    //   </>
    // </Modal>
  );
};

export default UserModal;

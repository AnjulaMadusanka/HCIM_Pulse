import React, { useEffect } from 'react';
import { Form } from 'antd';
import ProForm, {
  ProFormText,
  ProFormSelect,
  ProFormDatePicker,
  ModalForm,
} from '@ant-design/pro-form';
// import { useIntl, useAccess } from 'umi';
import { useState } from 'react';

import type { Dispatch } from 'umi';
import moment from 'moment';

interface IUserModalProps {
  loading?: boolean;
  divisions: any;
  visible: boolean;
  onOk: () => void;
  onCancel: () => void;
  target: any;
  handleSubmit: (saveData: any) => void;
  dispatch: Dispatch;
  isCreatingOrUpdating: boolean;
}

const UserModal: React.FC<IUserModalProps> = (props) => {
  const {
    visible,
    onOk,
    onCancel,
    // loading,
    divisions,
    target,
    handleSubmit,
    // dispatch,
    isCreatingOrUpdating,
  } = props;
  const [form] = Form.useForm();
  const [isAllowedAccess, setIsAllowAccess] = useState(true);

  // const access = useAccess();

  useEffect(() => {
    form.setFieldsValue({
      divisionId: (target && target.divisionId) || undefined,
      year: target && target.year,
      month: target && target.month,
      target: target && target.target,
    });
  }, [target, form, divisions]);

  return (
    // <Modal
    //   title={target && target.id ? 'Edit Target' : 'Create New Target'}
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
    //             target.id ? 'update' : 'create'
    //           } an ${startCase(toLower(selectedDivision))} target.`}
    //           type="warning"
    //           showIcon
    //         />
    //         <br />
    //       </>
    //     )}
    <ModalForm
      title={target && target.id ? 'Edit Target' : 'Create New Target'}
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
        okText: target && target.id ? 'Update' : 'Save',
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
      //     submitText: target && target.id ? 'Update' : 'Save',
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
        <ProFormSelect
          width="lg"
          initialValue={target?.divisionId || undefined}
          options={
            // [
            //   { value: '1', label: 'DevOps' },
            //   { value: '2', label: 'QA' },
            // ]
            divisions?.result?.map((element: any) => {
              return { value: element.id, label: element.name };
            })
          }
          placeholder="Division"
          name="divisionId"
          label="Division"
          // fieldProps={{
          //   onChange: handleDivisionChange,
          // }}
          rules={[
            {
              required: true,
              message: 'Division is mandatory',
            },
          ]}
        />
      </ProForm.Group>
      <ProForm.Group>
        <ProFormDatePicker
          width="lg"
          placeholder="Year/Month"
          initialValue={
            target?.date ? moment.unix(target?.date).format('YYYY/MM/DD') : moment.now()
          }
          name="date"
          label="Select Year/Month"
          fieldProps={{ picker: 'month', format: 'YYYY-MM' }}
          rules={[
            {
              required: true,
              message: 'Start Date & End Date are mandatory',
            },
          ]}
        />
      </ProForm.Group>
      <ProForm.Group>
        <ProFormText
          // disabled={!isAllowedAccess}
          name="value"
          label="Target"
          initialValue={target.value}
          fieldProps={{
            prefix: '$',
          }}
          width="lg"
          placeholder="Target"
          rules={[
            {
              required: true,
              message: 'Target value is mandatory',
              whitespace: false,
            },
            {
              pattern: RegExp('^[0-9]+$'),
              message: 'Target value must be number',
            },
          ]}
        />
      </ProForm.Group>
      <br />
    </ModalForm>
  );
};

export default UserModal;

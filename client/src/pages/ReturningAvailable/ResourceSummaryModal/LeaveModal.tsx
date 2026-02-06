import React, { useEffect } from 'react';
import { Form, Spin } from 'antd';
import ProForm, {
  ModalForm,
  ProFormDateRangePicker,
  ProFormTextArea,
} from '@ant-design/pro-form';
// import { useIntl, useAccess } from 'umi';
import { useState } from 'react';

import type { Dispatch } from 'umi';
import moment from 'moment';
import style from "../style.less"

interface IUserModalProps {
  loading?: boolean;
  visible: boolean;
  onOk: () => void;
  onCancel: () => void;
  leave: any;
  handleSubmit: (saveData: any, successCallBack: any) => void;
  dispatch: Dispatch;
  isCreatingOrUpdating: boolean;
}

const UserModal: React.FC<IUserModalProps> = (props) => {
  const {
    visible,
    onOk,
    onCancel,
    // loading,
    leave,
    handleSubmit,
    // dispatch,
    isCreatingOrUpdating,
  } = props;
  const [form] = Form.useForm();
  const [isAllowedAccess, setIsAllowAccess] = useState(true);
  const [loading, setLoading] = useState<boolean>(false);

  // const access = useAccess();

  useEffect(() => {
    form.setFieldsValue({
      range: [
        leave && leave.startDate
          ? moment.unix(leave.startDate).format('YYYY/MM/DD')
          : null,
        leave && leave.endDate ? moment.unix(leave.endDate).format('YYYY/MM/DD') : null,
      ],
      description: leave && leave.description,
    });
  }, [leave, form]);

  return (
      <ModalForm
        title={leave && leave.id ? 'Edit Leave' : 'Create New Leave'}
        visible={visible}
        width={500}
        modalProps={{
          centered: true,
          destroyOnClose: true,
          onOk: onOk,
          onCancel: () => {
            form.resetFields();
            onCancel();
            setIsAllowAccess(false);
          },
          okText: leave && leave.id ? 'Update' : 'Save',
          okButtonProps: {
            loading: isCreatingOrUpdating,
            disabled: !isAllowedAccess,
            size: 'middle',
          },
        }}
        initialValues={{}}
        form={form}
        onFinish={async (values) => {
          setLoading(true);
          handleSubmit(values, (isSuccess: boolean) => {
            setLoading(false);
            if (isSuccess) {
              form.resetFields();
              setIsAllowAccess(false);
              return Promise.resolve();
            } else {
              return Promise.reject();
            }
          });
        }}>
        {loading && <Spin size='large' className={style.leave_modal_loading_spin}/>}
        <ProForm.Group>
          <ProFormDateRangePicker
            width="lg"
            label="Start / End Date"
            placeholder={['Start Date', 'End Date']}
            name="range"
            rules={[
              {
                required: true,
                message: 'Start Date & End Date are mandatory',
              },
            ]}
          />
        </ProForm.Group>
        <ProForm.Group>
          <ProFormTextArea
            name="description"
            label="Special Notes"
            initialValue={leave.description}
            width="lg"
            placeholder="Add special note here"
            rules={[
              {
                required: false,
                message: 'Please enter the leave value',
              },
            ]}
          />
        </ProForm.Group>
        <br />
      </ModalForm>
  );
};

export default UserModal;

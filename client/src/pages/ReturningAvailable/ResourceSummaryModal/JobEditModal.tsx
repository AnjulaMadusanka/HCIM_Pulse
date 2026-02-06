import React, { useEffect } from 'react';
import { Col, Form, Row } from 'antd';
import ProForm, {
  ModalForm,
  ProFormDatePicker,
  ProFormDigit,
  ProFormSlider,
} from '@ant-design/pro-form';
// import { useIntl, useAccess } from 'umi';
import { getSession } from '@/session/auth';
import { useState } from 'react';

import type { Dispatch } from 'umi';
import moment from 'moment';
import { camelCase, startCase } from 'lodash';

interface IJobModalProps {
  loading?: boolean;
  visible: boolean;
  attributes: Array<'RETURN_PERCENTAGE' | 'RETURN_DATE' | ''>;
  onOk: () => void;
  onCancel: () => void;
  job: any;
  handleSubmit: (saveData: any) => void;
  dispatch: Dispatch;
  isUpdating: boolean;
}

const JobModal: React.FC<IJobModalProps> = (props) => {
  const { visible, onOk, onCancel, loading, job, handleSubmit, isUpdating, attributes } =
    props;
  const [form] = Form.useForm();
  const { permissionData } = getSession();
  const [isAllowedAccess, setIsAllowAccess] = useState(true);

  // const access = useAccess();

  useEffect(() => {
    form.setFieldsValue({
      endDate:
        job && job?.endDate
          ? moment.unix(job.endDate).format('YYYY/MM/DD')
          : moment.now(),
      returnPercentage: (job && job.returnPercentage) ? job.returnPercentage : 0,
    });
  }, [job, form]);

  /* TODO temp-fix */
  const title = startCase(camelCase(`Edit ${attributes?.[0]}`));

  return (
    <ModalForm
      title={title}
      visible={visible}
      width={600}
      modalProps={{
        centered: true,
        destroyOnClose: true,
        onOk: onOk,
        onCancel: () => {
          form.resetFields();
          onCancel();
          setIsAllowAccess(false);
        },
        okText: job && job.id ? 'Update' : 'Save',
        okButtonProps: {
          loading: isUpdating,
          disabled: !isAllowedAccess,
          size: 'middle',
        },
      }}
      initialValues={{}}
      form={form}
      onFinish={(values) => {
        handleSubmit(values);
        // form.resetFields();
        setIsAllowAccess(false);
        return Promise.resolve();
      }}>
      {attributes && attributes?.includes('RETURN_DATE') && (
        <ProForm.Group>
          <ProFormDatePicker
            width="lg"
            label="Return Date"
            placeholder={'Return Date'}
            initialValue={
              job?.endDate ? moment.unix(job.endDate).format('YYYY/MM/DD') : moment.now()
            }
            name="endDate"
            rules={[
              {
                required: true,
                message: 'Return date is required',
              },
            ]}
          />
        </ProForm.Group>
      )}
      {attributes && attributes?.includes('RETURN_PERCENTAGE') && (
        <ProForm.Group>
          <Row>
            <Col span={19}>
              <ProFormSlider
                // disabled={!isAllowedAccess}
                name="returnPercentage"
                label="Return Percentage"
                initialValue={job?.returnPercentage}
                width="lg"
                placeholder="Return Percentage"
                min={0}
                max={100}
              />
            </Col>
            <Col span={5}>
              <ProFormDigit
                // disabled={!isAllowedAccess}
                name="returnPercentage"
                style={{ margin: '0 16px' }}
                initialValue={job?.returnPercentage}
                fieldProps={{
                  addonAfter: '%',
                }}
                min={0}
                max={100}
              />
            </Col>
          </Row>
        </ProForm.Group>
      )}
    </ModalForm>
  );
};

export default JobModal;

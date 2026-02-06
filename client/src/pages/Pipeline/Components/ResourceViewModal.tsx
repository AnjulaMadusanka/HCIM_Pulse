import React, { useEffect } from 'react';
import { Form, Tooltip, Tag } from 'antd';
import ProForm, {
  ProFormText,
  ProFormSelect,
  ProFormDatePicker,
  ProFormMoney,
  ModalForm,
} from '@ant-design/pro-form';
import { useIntl } from 'umi';
import { convertTimeUnixToCompanyTimezone } from '@/utils/utils';
import { isEmpty } from 'lodash';
import { SHORE_TYPE, RESOURCE_CONTRACT_TYPE } from '@/constants/index';
import styles from "../pipeline.less";

interface AllResourceProps {
  visible: boolean;
  onCancle: () => void;
  levels?: any;
  divisions?: any;
  isCreatingOrUpdating?: boolean;
  resource?: any;
  employeeType: any;
}

export const AllResourceViewModal: React.FC<AllResourceProps> = (props) => {
  const { visible, onCancle, levels, divisions, resource, employeeType } = props;

  const intl = useIntl();
  const [form] = Form.useForm();

  const levelsOption = levels?.map((level: any) => {
    return {
      value: level.id,
      label: (
        <Tooltip title={level.shortName} placement="topLeft">
          {<div style={{ width: '100%' }}>{level.levelName}</div>}
        </Tooltip>
      ),
    };
  });

  const divisionOptions = divisions?.map((division: any) => {
    return {
      value: division.id,
      label: division.name,
    };
  });

  const employeeTypeOptions = employeeType?.map((EmployeeType: any) => {
    return {
      value: EmployeeType.id,
      label: (
        <Tooltip title={EmployeeType?.type} placement="topLeft">
          <div style={{ width: '100%' }}>{EmployeeType?.shortName}</div>
        </Tooltip>
      ),
    };
  });

  useEffect(() => {
    form.setFieldsValue({
      employeeId: resource && resource.employee_code,
      name: resource && resource.resourceName,
      employeeTypeId: resource && resource.employeeTypeId,
      divisionId: resource && resource.divisionId,
      address: resource && resource.address === ' ' ? null : resource.address,
      location: resource && resource.location === ' ' ? null : resource.location,
      shore: resource && resource.shore,
      phoneNo: resource && resource.phoneNumber,
      email: resource && resource.email,
      levelId: resource && resource.levelId,
      contractStartDate:
        resource && resource.contractStartDate
          ? convertTimeUnixToCompanyTimezone(resource.contractStartDate, 'YYYY-MM-DD')
          : null,
      contractEndDate:
        resource && resource.contractEndDate
          ? convertTimeUnixToCompanyTimezone(resource.contractEndDate, 'YYYY-MM-DD')
          : null,
      costPerDay: resource && resource.costPerDay,
      contractType: resource && resource.contractType,
      salary: resource && resource.salary,
      staffCare: resource && resource.staffCare,
      skillIds:
        resource && !isEmpty(resource?.resourceSkills) ? (
          resource?.resourceSkills?.map((element: any) => {
            return <Tag>{element.skill.name}</Tag>;
          })
        ) : (
          <>{'-'}</>
        ),
    });
  }, [form, resource]);

  return (
    <ModalForm
      title={'View Resource'}
      form={form}
      visible={visible}
      modalProps={{
        centered: true,
        destroyOnClose: true,
        onCancel: () => {
          form.resetFields();
          onCancle();
        },
      }}
      submitter={{
        submitButtonProps: {
          hidden: true,
        },
      }}
      width={550}>
      <div
        style={{
          height: 600,
          overflowY: 'auto',
        }}>
        <ProForm.Group>
          <ProFormText
            readonly={true}
            width="lg"
            placeholder={intl.formatMessage({
              id: 'pages.allResources.employeeId.placeholoder',
              defaultMessage: 'Employee ID',
            })}
            name="employeeId"
            label={<div className={styles.view_modal_field_lable}>Employee ID</div>}
          />
        </ProForm.Group>
        <ProForm.Group>
          <ProFormText
            readonly={true}
            width="lg"
            placeholder={intl.formatMessage({
              id: 'pages.allResources.name.placeholoder',
              defaultMessage: 'Resource Name',
            })}
            name="name"
            label={<div className={styles.view_modal_field_lable}>Resource Name</div>}
          />
        </ProForm.Group>
        <ProForm.Group>
          <ProFormSelect
            readonly={true}
            width="lg"
            placeholder={intl.formatMessage({
              id: 'pages.allResources.division.placeholder',
              defaultMessage: 'Employee Type',
            })}
            name="employeeTypeId"
            label={<div className={styles.view_modal_field_lable}>Employee Type</div>}
            options={employeeTypeOptions}
          />
        </ProForm.Group>
        <ProForm.Group>
          <ProFormSelect
            readonly={true}
            width="lg"
            placeholder={intl.formatMessage({
              id: 'pages.allResources.division.placeholder',
              defaultMessage: 'Division',
            })}
            name="divisionId"
            label={<div className={styles.view_modal_field_lable}>Division</div>}
            options={divisionOptions}
          />
        </ProForm.Group>
        <ProForm.Group>
          <ProFormSelect
            readonly={true}
            width="lg"
            placeholder={intl.formatMessage({
              id: 'pages.allResources.levles.placeholder',
              defaultMessage: 'Level',
            })}
            name="levelId"
            label={<div className={styles.view_modal_field_lable}>Level</div>}
            options={levelsOption}
          />
        </ProForm.Group>
        <ProForm.Group>
          <ProFormDatePicker
            readonly={true}
            width="lg"
            label={<div className={styles.view_modal_field_lable}>Contract Start Date</div>}
            name={'contractStartDate'}
            placeholder={intl.formatMessage({
              id: 'pages.allResources.contractStartDate.placeholder',
              defaultMessage: 'Contract Start Date',
            })}
          />
        </ProForm.Group>
        <ProForm.Group>
          <ProFormDatePicker
            readonly={true}
            width="lg"
            label={<div className={styles.view_modal_field_lable}>Contract End Date</div>}
            name={'contractEndDate'}
            placeholder={intl.formatMessage({
              id: 'pages.allResources.contractEndDate.placeholder',
              defaultMessage: 'Contract End Date',
            })}
          />
        </ProForm.Group>
        <ProForm.Group>
          <ProFormText
            readonly={true}
            width="lg"
            placeholder={intl.formatMessage({
              id: 'pages.allResources.location.placeholoder',
              defaultMessage: 'Location',
            })}
            name="location"
            label={<div className={styles.view_modal_field_lable}>Location</div>}
          />
        </ProForm.Group>
        <ProForm.Group>
          <ProFormText
            readonly={true}
            width="lg"
            placeholder={intl.formatMessage({
              id: 'pages.allResources.address.placeholoder',
              defaultMessage: 'Address',
            })}
            name="address"
            label={<div className={styles.view_modal_field_lable}>Address</div>}
          />
        </ProForm.Group>
        <ProForm.Group>
          <ProFormSelect
            readonly={true}
            width="lg"
            placeholder={intl.formatMessage({
              id: 'pages.allResources.shore.placeholoder',
              defaultMessage: 'Onshore/Offshore',
            })}
            name="shore"
            label={<div className={styles.view_modal_field_lable}>Onshore/Offshore</div>}
            options={SHORE_TYPE}
          />
        </ProForm.Group>
        <ProForm.Group>
          <ProFormText
            readonly={true}
            width="lg"
            placeholder={intl.formatMessage({
              id: 'pages.allResources.email.placeholoder',
              defaultMessage: 'Email',
            })}
            name="email"
            label={<div className={styles.view_modal_field_lable}>Email</div>}
          />
        </ProForm.Group>
        <ProForm.Group>
          <ProFormText
            readonly={true}
            width="lg"
            placeholder={intl.formatMessage({
              id: 'pages.allResources.phoneNumber.placeholoder',
              defaultMessage: 'Phone Number',
            })}
            name="phoneNo"
            label={<div className={styles.view_modal_field_lable}>Phone Number</div>}
          />
        </ProForm.Group>
        <ProForm.Group>
          <ProFormMoney
            readonly={true}
            locale="en-US"
            width="lg"
            placeholder={intl.formatMessage({
              id: 'pages.allResources.costPerDay.placeholoder',
              defaultMessage: 'Cost Per Day',
            })}
            name="costPerDay"
            label={<div className={styles.view_modal_field_lable}>Cost Per Day</div>}
            initialValue={0}
            min={0}
          />
        </ProForm.Group>
        <ProForm.Group>
          <ProFormSelect
            label={<div className={styles.view_modal_field_lable}>Contract Type</div>}
            readonly={true}
            width={'lg'}
            name="contractType"
            placeholder={intl.formatMessage({
              id: 'pages.allResources.rateTypes.placeholder',
              defaultMessage: 'Contract Type',
            })}
            options={RESOURCE_CONTRACT_TYPE}
          />
        </ProForm.Group>
        <ProForm.Group>
          <ProFormMoney
            label={<div className={styles.view_modal_field_lable}>Salary</div>}
            readonly={true}
            name={'salary'}
            width={'lg'}
            locale="en-US"
            placeholder={intl.formatMessage({
              id: 'pages.allResources.salary.placeholoder',
              defaultMessage: 'Salary',
            })}
            initialValue={0}
            min={0}
          />
        </ProForm.Group>
        <ProForm.Group>
          <ProFormText
            width="lg"
            readonly={true}
            placeholder={intl.formatMessage({
              id: 'pages.allResources.satffCare.placeholoder',
              defaultMessage: 'Staff Care',
            })}
            name="staffCare"
            label={<div className={styles.view_modal_field_lable}>Staff Care</div>}
          />
        </ProForm.Group>
        <ProForm.Group>
          <ProFormText
            readonly={true}
            width="lg"
            placeholder={intl.formatMessage({
              id: 'pages.allResources.skills.placeholder',
              defaultMessage: 'Skills',
            })}
            name="skillIds"
            label={<div className={styles.view_modal_field_lable}>Skills</div>}
            isList={true}
          />
        </ProForm.Group>
      </div>
    </ModalForm>
  );
};

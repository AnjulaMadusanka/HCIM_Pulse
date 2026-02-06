import React, { ReactNode, useEffect, useState } from 'react';
import { Form, Tooltip, Row, Col } from 'antd';
import ProForm, {
  ProFormText,
  ProFormSelect,
  ProFormDatePicker,
  ProFormTextArea,
  ModalForm,
} from '@ant-design/pro-form';
import { Dispatch, useIntl } from 'umi';
import { SHORE_TYPE, RESOURCE_CONTRACT_TYPE } from '@/constants/index';
import { convertTimeUnixToCompanyTimezone } from '@/utils/utils';
import { isEmpty, trim } from 'lodash';

interface AllResourceProps {
  visible: boolean;
  onOk: () => void;
  onCancle: () => void;
  handleSubmit: (data: any) => void;
  dispatch: Dispatch;
  skills: any;
  levels: any;
  divisions: any;
  isCreatingOrUpdating: boolean;
  resource: any;
  employeeType: any;
  createNewSkill: (skillName: string) => void;
}

type OptionType = {
  label: string | ReactNode;
  value: string;
}

export const AllResourceModal: React.FC<AllResourceProps> = (props) => {
  const {
    visible,
    onOk,
    onCancle,
    handleSubmit,
    skills,
    levels,
    divisions,
    isCreatingOrUpdating,
    resource,
    dispatch,
    employeeType,
    createNewSkill,
  } = props;

  const intl = useIntl();
  const [form] = Form.useForm();
  const [isAllowedAccess, setIsAllowAccess] = useState(true);
  const regex = new RegExp(/^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{0,}$/im);
  const numberRegEx = new RegExp(/^\d+(\.\d{1,2})?$/);
  const [isEmailTaken, setEmailTaken] = useState(false);
  const [isEmailTakenMessage, setEmailTakenMessage] = useState('');
  const [isContactNumberTaken, setContactNumberTaken] = useState(false);
  const [isContactNumberTakenMessage, setContactNumberTakenMessage] = useState('');
  const [searchKeyWord, SetSearchKeyWord] = useState<string>('');

  const handleValidate = async (e: any) => {
    if (e?.target?.id === 'email') {
      try {
        const { email } = await form.validateFields(['email']);
        let payload: any = {};
        if (resource?.id) {
          payload = {
            field: 'email',
            value: email,
            resourceId: resource?.id,
          };
        } else {
          payload = {
            field: 'email',
            value: email,
          };
        }
        dispatch({
          type: 'resource/validateSaveData',
          payload: payload,
          onComplete: async (data: any) => {
            setEmailTaken(data?.isAlreadyTaken);
            if (data?.isAlreadyTaken) {
              setEmailTakenMessage('Email already exists');
              form.setFields([
                {
                  name: ['email'],
                  errors: ['Email already exists'],
                },
              ]);
            }
          },
        });
      } catch (errorInfo) {
        console.error('Failed:', errorInfo);
      }
    }
    if (e?.target?.id === 'phoneNo') {
      try {
        const { phoneNo } = await form.validateFields(['phoneNo']);
        if (!phoneNo) {
          return;
        }

        let payload: any = {};
        if (resource?.id) {
          payload = {
            field: 'phoneNo',
            value: phoneNo,
            resourceId: resource?.id,
          };
        } else {
          payload = {
            field: 'phoneNo',
            value: phoneNo,
          };
        }

        dispatch({
          type: 'resource/validateSaveData',
          payload: payload,
          onComplete: async (data: any) => {
            setContactNumberTaken(data?.isAlreadyTaken);
            if (data?.isAlreadyTaken) {
              setContactNumberTakenMessage('Phone number already exists');
              form.setFields([
                {
                  name: ['phoneNo'],
                  errors: ['Phone number already exists'],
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

  const levelsOption: OptionType[] = levels?.map((level: any) => {
    return {
      value: level.id,
      label: level?.levelName,
    };
  });

  const skillOption: OptionType[] = skills?.map((skill: any) => {
    return {
      value: skill.id,
      label: skill.skillName,
    };
  });

  const divisionOptions: OptionType[] = divisions?.map((division: any) => {
    return {
      value: division.id,
      label: division.name,
    };
  });

  const employeeTypeOptions: OptionType[] = employeeType?.map((EmployeeType: any) => {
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
      name: resource && resource.resourceName,
      divisionId: resource && resource.divisionId,
      address: resource && resource.address,
      location:
        resource && trim(resource.location).length !== 0 ? resource.location : null,
      phoneNo: resource && resource.phoneNumber,
      email: resource && resource.email,
      levelId: resource && resource.levelId,
      costPerDay: resource && resource.costPerDay,
      skillIds:
        resource && resource?.resourceSkills?.map((element: any) => element.skillId),
      recruitementDate:
        resource && resource.recruitementDate
          ? convertTimeUnixToCompanyTimezone(resource.recruitementDate, 'MM/DD/YYYY')
          : null,
      shore: resource && resource.shore,
      employeeTypeId: resource && resource.employeeTypeId,
      contractStartDate:
        resource && resource.contractStartDate
          ? convertTimeUnixToCompanyTimezone(resource.contractStartDate, 'MM/DD/YYYY')
          : null,
      contractEndDate:
        resource && resource.contractEndDate
          ? convertTimeUnixToCompanyTimezone(resource.contractEndDate, 'MM/DD/YYYY')
          : null,
      staffCare: resource && resource.staffCare,
      contractType: resource && resource.contractType,
      salary: resource && resource.salary,
    });
  }, [form, resource, visible]);

  const formatSubmitData = (values: any) => {
    let skillIdList: any[] = [];
    values?.skillIds?.map((value: any) => {
      let oldSKill = skills?.find((skill: any) => skill.id === value);
      if (!oldSKill) {
        const newSkill = skills?.find(
          (skill: any) => skill.skillName?.toLowerCase() === value?.toLowerCase()
        );
        if (newSkill) {
          skillIdList.push(newSkill?.id);
        }
      } else {
        skillIdList.push(oldSKill?.id);
      }
      return skillIdList;
    });
    return { ...values, skillIds: skillIdList };
  };
  return (
    <ModalForm
      title={resource && resource.id ? 'Edit Resource' : 'Create New Resource'}
      form={form}
      visible={visible}
      modalProps={{
        centered: true,
        destroyOnClose: true,
        onOk: onOk,
        onCancel: () => {
          form.resetFields();
          onCancle();
          setIsAllowAccess(false);
        },
        okText: resource && resource.id ? 'Update' : 'Save',
        okButtonProps: {
          loading: isCreatingOrUpdating,
          disabled: !isAllowedAccess,
          size: 'middle',
        },
      }}
      onFinish={(values: any) => {
        if (isEmailTaken) {
          form.setFields([
            {
              name: ['email'],
              errors: [isEmailTakenMessage],
            },
          ]);
        }

        if (isContactNumberTaken) {
          form.setFields([
            {
              name: ['phoneNo'],
              errors: [isContactNumberTakenMessage],
            },
          ]);
        }
        if (isEmailTaken || isContactNumberTaken) {
          return Promise.reject();
        }
        const formatData = formatSubmitData(values);
        handleSubmit(formatData);
        form.resetFields();
        return Promise.resolve();
      }}
      onBlur={handleValidate}
      width={550}>
      <div
        style={{ height: '700px', overflow: 'auto', paddingRight: 15, paddingLeft: 20 }}>
        <ProForm.Group>
          <ProFormText
            width="xl"
            placeholder={intl.formatMessage({
              id: 'pages.allResources.name.placeholoder',
              defaultMessage: 'Resource Name',
            })}
            name="name"
            label="Resource Name"
            rules={[
              {
                required: true,
                message: 'Resource name is mandatory',
              },
            ]}
          />
        </ProForm.Group>
        <Row justify="space-between">
          <Col span={11}>
            <ProForm.Group>
              <ProFormSelect
                width="lg"
                placeholder={intl.formatMessage({
                  id: 'pages.allResources.employeeType.placeholder',
                  defaultMessage: 'Employee Type',
                })}
                name="employeeTypeId"
                label="Employee Type"
                rules={[
                  {
                    required: true,
                    message: 'Employee type is mandatory',
                  },
                ]}
                options={employeeTypeOptions}
              />
            </ProForm.Group>
          </Col>
          <Col span={11}>
            <ProForm.Group>
              <ProFormSelect
                width="lg"
                placeholder={intl.formatMessage({
                  id: 'pages.allResources.division.placeholder',
                  defaultMessage: 'Division',
                })}
                name="divisionId"
                label="Division"
                rules={[
                  {
                    required: true,
                    message: 'Division is mandatory',
                  },
                ]}
                showSearch={true}
                options={divisionOptions}
              />
            </ProForm.Group>
          </Col>
        </Row>
        <Row justify="space-between">
          <Col span={11}>
            <ProForm.Group>
              <ProFormSelect
                width="lg"
                placeholder={intl.formatMessage({
                  id: 'pages.allResources.levles.placeholder',
                  defaultMessage: 'Level',
                })}
                name="levelId"
                label="Level"
                rules={[
                  {
                    required: true,
                    message: 'Level is mandatory',
                  },
                ]}
                showSearch={true}
                options={levelsOption}
              />
            </ProForm.Group>
          </Col>
          <Col span={11}>
            <ProForm.Group>
              <ProFormText
                width="lg"
                placeholder={intl.formatMessage({
                  id: 'pages.allResources.location.placeholoder',
                  defaultMessage: 'Location',
                })}
                name="location"
                label="Location"
              />
            </ProForm.Group>
          </Col>
        </Row>
        <Row justify="space-between">
          <Col span={11}>
            <ProForm.Group>
              <ProFormSelect
                width="lg"
                placeholder={intl.formatMessage({
                  id: 'pages.allResources.OnshoreOffshore.placeholoder',
                  defaultMessage: 'Onshore/Offshore',
                })}
                name="shore"
                label="Onshore/Offshore"
                rules={[
                  {
                    required: true,
                    message: 'Onshore/Offshore status is mandatory',
                  },
                ]}
                options={SHORE_TYPE}
              />
            </ProForm.Group>
          </Col>
          <Col span={11}>
            <ProForm.Group>
              <ProFormText
                width="lg"
                placeholder={intl.formatMessage({
                  id: 'pages.allResources.email.placeholoder',
                  defaultMessage: 'Email',
                })}
                name="email"
                label="Email"
                rules={[
                  {
                    required: true,
                    message: 'Email is mandatory',
                  },
                  {
                    type: 'email',
                    message: 'Invalid email address',
                  },
                  {
                    max: 100,
                    message: 'Email address must be up to 100 characters',
                  },
                ]}
                fieldProps={{
                  onChange: (event: any) => {
                    handleValidate(event);
                  },
                }}
              />
            </ProForm.Group>
          </Col>
        </Row>
        <ProForm.Group>
          <ProFormTextArea
            width="xl"
            placeholder={intl.formatMessage({
              id: 'pages.allResources.address.placeholoder',
              defaultMessage: 'Address',
            })}
            name="address"
            label="Address"
          />
        </ProForm.Group>
        <Row justify="space-between">
          <Col span={11}>
            <ProForm.Group>
              <ProFormText
                width="lg"
                placeholder={intl.formatMessage({
                  id: 'pages.allResources.phoneNumber.placeholoder',
                  defaultMessage: 'Phone Number',
                })}
                name="phoneNo"
                label="Phone Number"
                rules={[
                  {
                    pattern: regex,
                    message: 'Enter a valid phone number',
                  },
                ]}
                fieldProps={{
                  onChange: (event: any) => {
                    handleValidate(event);
                  },
                }}
              />
            </ProForm.Group>
          </Col>
          <Col span={11}>
            <ProForm.Group>
              <ProFormText
                fieldProps={{
                  prefix: <>{'$'}</>,
                }}
                label="Cost Per Day"
                name={'costPerDay'}
                placeholder={intl.formatMessage({
                  id: 'pages.allResources.costPerDay.placeholoder',
                  defaultMessage: 'Cost Per Day',
                })}
                rules={[
                  {
                    pattern: numberRegEx,
                    message: 'Value cannot be accepted',
                  },
                ]}
              />
            </ProForm.Group>
          </Col>
        </Row>
        <ProForm.Group>
          <ProFormSelect
            mode="tags"
            width="xl"
            placeholder={intl.formatMessage({
              id: 'pages.allResources.skills.placeholder',
              defaultMessage: 'Skills',
            })}
            name="skillIds"
            label="Skills"
            options={skillOption}
            showSearch={true}
            fieldProps={{
              onSearch: (value: string) => {
                SetSearchKeyWord(value);
              },
              onKeyUp: (value: any) => {
                if (value?.keyCode === 13 && !isEmpty(searchKeyWord)) {
                  const isExistSkillName = skills?.find(
                    (skill: any) =>
                      skill?.skillName?.toLowerCase() === searchKeyWord?.toLowerCase()
                  );
                  if (!isExistSkillName) {
                    createNewSkill(searchKeyWord);
                  }
                }
              },
              onSelect: (value: any, option: any) => {
                const isExistSkillName = skills?.find(
                  (skill: any) => skill?.skillName?.toLowerCase() === value?.toLowerCase()
                );
                if (value !== option?.key && !isExistSkillName) {
                  createNewSkill(value);
                }
              },
              autoFocus: false,
              autoClearSearchValue: true,
              optionItemRender: (item: any) => {
                return <div>{item?.label}</div>;
              },
            }}
          />
        </ProForm.Group>
        <Row justify="space-between">
          <Col span={11}>
            <ProForm.Group>
              <ProFormDatePicker
                width="lg"
                label="Contract Start Date"
                name={'contractStartDate'}
                placeholder={intl.formatMessage({
                  id: 'pages.allResources.contractStartDate.placeholder',
                  defaultMessage: 'Contract Start Date',
                })}
              />
            </ProForm.Group>
          </Col>
          <Col span={11}>
            <ProForm.Group>
              <ProFormDatePicker
                width="lg"
                label="Contract End Date"
                name={'contractEndDate'}
                placeholder={intl.formatMessage({
                  id: 'pages.allResources.contractEndDate.placeholder',
                  defaultMessage: 'Contract End Date',
                })}
              />
            </ProForm.Group>
          </Col>
        </Row>
        <ProForm.Group>
          <ProFormText
            width="xl"
            placeholder={intl.formatMessage({
              id: 'pages.allResources.satffCare.placeholoder',
              defaultMessage: 'Staff Care',
            })}
            name="staffCare"
            label="Staff Care"
            rules={[
              {
                max: 50,
                message: 'Staff Care name length must be less than 50',
              },
            ]}
          />
        </ProForm.Group>
        <ProForm.Group
          title="Contractor Daily Rate or FTE Package"
          titleStyle={{ fontWeight: 400 }}>
          <Row>
            <Col span={10}>
              <ProForm.Group>
                <ProFormSelect
                  width={'lg'}
                  name="contractType"
                  placeholder={intl.formatMessage({
                    id: 'pages.allResources.rateTypes.placeholder',
                    defaultMessage: 'Contract Type',
                  })}
                  options={RESOURCE_CONTRACT_TYPE}
                />
              </ProForm.Group>
            </Col>
            <Col span={14}>
              <ProForm.Group>
                {/* <ProFormMoney locale="en-US" width={'lg'} name="rate" placeholder={'Rate'} /> */}
                <ProFormText
                  fieldProps={{
                    prefix: <>{'$'}</>,
                  }}
                  name={'salary'}
                  width={'lg'}
                  placeholder={intl.formatMessage({
                    id: 'pages.allResources.rate.placeholoder',
                    defaultMessage: 'Salary',
                  })}
                  rules={[
                    {
                      pattern: numberRegEx,
                      message: 'Value cannot be accepted',
                    },
                  ]}
                />
              </ProForm.Group>
            </Col>
          </Row>
        </ProForm.Group>
      </div>
    </ModalForm>
  );
};

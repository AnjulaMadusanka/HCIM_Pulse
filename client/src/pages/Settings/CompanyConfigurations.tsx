import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Alert, Form, Popconfirm, Space } from 'antd';
import { connect } from 'umi';
import ProForm, {
  ProFormSelect,
  ProFormSwitch,
  ProFormField,
} from '@ant-design/pro-form';
import { Access } from 'umi';
import type { ConnectState } from '@/models/connect';
import type { Dispatch, ConnectProps } from 'umi';
import ct from 'countries-and-timezones';
import { getSession } from '@/session/auth';
import { SESSION_KEY } from '@/constants';
import ReturnDateConfiguration from './ReturnDateConfiguration';

type CompanyProps = {
  dispatch: Dispatch;
  loading: boolean;
  company?: any;
  isUpsertingCompany: boolean;
  allCountryList: any;
} & ConnectProps;

const CompanyConfigurations: React.FC<CompanyProps> = (props) => {
  const { loading, company, isUpsertingCompany, dispatch, allCountryList } = props;
  const [form] = Form.useForm();
  const [countryCode, setCountryCode] = useState(company?.countryCode);
  const [states, setStateList] = useState<any>([]);
  const [isStateSelected, setStateSelected] = useState(company.isStateSelected);
  const [isWarningOk, setIsWarningOk] = useState<boolean>(false);
  const timezones = ct.getTimezonesForCountry(countryCode ? countryCode : company?.countryCode);
  let timezoneList: string[] = [];

  for (const key in timezones) {
    timezoneList.push(`${timezones[key]?.name} GMT(${timezones[key]?.utcOffsetStr})`);
  }

  let countryList: any[] = [];
  allCountryList.map((country: any) => {
    countryList.push({
      isoCode: country.code,
      name: country.name,
    });
  });
  const handleSaveOrUpdate = async (values: any) => {
    const selectedCountry = countryList.filter(
      (country: any) => country.isoCode === values?.countryCode
    );
    const selectedState = states.filter(
      (state: any) => state.isoCode === values?.stateCode
    );
    const saveData = {
      ...values,
      stateCode: isStateSelected ? values?.stateCode : null,
      countryName: selectedCountry[0].name,
      stateName: isStateSelected ? selectedState[0].name : null,
    };
    if (values?.timezone) {
      const userSession = getSession();
      const updatedData = {
        ...userSession,
        companyTimezone: values?.timezone ? values?.timezone.split(' ')[0] : null,
      };
      localStorage.setItem(SESSION_KEY, JSON.stringify(updatedData));
    }
    dispatch({
      type: 'company/upsert',
      payload: saveData,
      onComplete: () => {
        fetchCompanyConfigs();
        setCountryCode(company.countryCode);
        setIsWarningOk(false);
      },
    });
  };

  const fetchCompanyConfigs = () => {
    dispatch({
      type: 'company/fetch',
      payload: {},
      onComplete: async () => {
        setCountryCode(company.countryCode);
      },
    });
  };

  const fetchHolidayAPICountryList = () => {
    dispatch({
      type: 'company/fetchAllCountryList',
      payload: {},
    });
  };

  const fetchStateList = (countryCode: string) => {
    let stateList: any[] = [];
    allCountryList.map((country: any) => {
      if (countryCode === country?.code) {
        country?.subdivisions.map((state: any) => {
          const stateCode: string = state?.code;
          stateList.push({
            isoCode: stateCode.split('-')[1],
            name: state.name,
          });
        });
      }
    });
    setStateList(stateList);
  };

  const handleUpdateCompanyReturnDateConfig = (values: any) => {
    const payload = {
      id: company?.id,
      name: company?.name,
      countryCode: company?.countryCode,
      stateCode: company?.stateCode,
      isStateSelected: company?.isStateSelected,
      countryName: company?.countryName,
      stateName: company?.stateName,
      timezone: company?.timezone,
      holidayType: values?.holidayTypes,
      nonWorkingDay: values?.nonWorkingDays,
    };
    dispatch({
      type: 'company/updateReturnDateConfi',
      payload: payload,
    });
  };
  useEffect(() => {
    fetchCompanyConfigs();
    fetchHolidayAPICountryList();
  }, []);

  useEffect(() => {
    if (company && allCountryList) {
      setStateSelected(company.isStateSelected);
      fetchStateList(company.countryCode);
    }
  }, [company, allCountryList]);

  return (
    <>
      <Access accessible={true} fallback={<Alert message="Access Denied" banner />}>
        <Row gutter={[24, 24]}>
          <Col span={24}>
            <Card
              title="Define Company Configurations"
              loading={loading}
              headStyle={{
                fontSize: '16pt',
              }}>
              <ProForm
                initialValues={{}}
                form={form}
                submitter={{
                  render: (_, dom) => dom.pop(),
                  searchConfig: {
                    resetText: 'Reset',
                    submitText: 'Update',
                  },
                  submitButtonProps: {
                    loading: isUpsertingCompany || loading,
                    disabled: false,
                    size: 'middle',
                  },
                  resetButtonProps: {
                    style: {
                      // Hide the reset button
                      display: 'none',
                    },
                  },
                }}
                onFinish={(values) => {
                  handleSaveOrUpdate(values);
                  form.resetFields();
                  return Promise.resolve();
                }}>
                <ProForm.Group>
                  <ProFormSelect
                    name="countryCode"
                    label="Country"
                    showSearch
                    width="lg"
                    initialValue={company.countryCode}
                    fieldProps={{
                      onChange: (e) => {
                        setCountryCode(e);
                        fetchStateList(e);
                        form.setFieldsValue({
                          stateCode: '',
                          isStateSelected: false,
                          timezone: null
                        });
                        setStateSelected(false);
                      },
                      autoFocus: false,
                    }}
                    options={countryList.map((country: any) => {
                      return { value: country.isoCode, label: country.name };
                    })}
                    placeholder="Country"
                    rules={[
                      {
                        required: true,
                        message: 'Please select the country',
                      },
                    ]}
                  />
                </ProForm.Group>
                <ProForm.Group>
                  <ProFormSwitch
                    disabled={false}
                    name="isStateSelected"
                    label="Select State"
                    initialValue={company.isStateSelected}
                    width="lg"
                    fieldProps={{
                      onChange: (e) => {
                        setStateSelected(e);
                      },
                    }}
                    placeholder={'State'}
                  />
                </ProForm.Group>
                {Boolean(isStateSelected) && (
                  <ProForm.Group>
                    <ProFormSelect
                      name="stateCode"
                      label="State"
                      initialValue={company.stateCode}
                      showSearch
                      width="lg"
                      options={states.map((state: any) => {
                        return { value: state.isoCode, label: state.name };
                      })}
                      placeholder="State"
                      required={true}
                      rules={[
                        ({ getFieldValue }) => ({
                          validator(_, value) {
                            if (value && getFieldValue('isStateSelected')) {
                              return Promise.resolve();
                            }
                            return Promise.reject(new Error('Please select the state'));
                          },
                        }),
                      ]}
                    />
                  </ProForm.Group>
                )}
                <ProForm.Group>
                  {!isWarningOk && (
                    <Popconfirm
                      placement="right"
                      onConfirm={() => {
                        setIsWarningOk(true);
                      }}
                      okText="Yes"
                      cancelText="No"
                      title={
                        <Card title="Timezone updated" bordered={false}>
                          Changing the timezone may impact your past data represented on
                          the Dashboard. Are you sure you want to continue?
                        </Card>
                      }>
                      <Space>
                        <ProFormField
                          name={'timezone'}
                          label="Timezone"
                          width={'lg'}
                          placeholder={'Timezone'}
                          initialValue={company.timezone}
                          allowClear={false}
                          editable={false}
                          rules={[
                            {
                              required: true,
                              message: 'Please select the timezone',
                            },
                          ]}
                        />
                      </Space>
                    </Popconfirm>
                  )}
                  {isWarningOk && (
                    <ProFormSelect
                      name={'timezone'}
                      label="Timezone"
                      width={'lg'}
                      initialValue={company.timezone}
                      options={timezoneList}
                      placeholder={'Timezone'}
                      showSearch
                      rules={[
                        {
                          required: true,
                          message: 'Please select the timezone',
                        },
                      ]}
                    />
                  )}
                </ProForm.Group>
              </ProForm>
            </Card>
          </Col>
          <Col span={24}>
            <ReturnDateConfiguration
              handleSubmit={handleUpdateCompanyReturnDateConfig}
              company={company}
              loading={loading}
            />
          </Col>
        </Row>
      </Access>
    </>
  );
};

export default connect(({ company, loading }: ConnectState) => {
  return {
    company: company.configurations,
    loading: loading.models.company,
    isUpsertingCompany: loading.effects['company/upsert'],
    allCountryList: company.allCountryList,
  };
})(CompanyConfigurations);

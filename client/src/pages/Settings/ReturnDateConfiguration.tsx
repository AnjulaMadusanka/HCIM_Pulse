import React, { useEffect, useState } from 'react';
import { Card, Typography, Form, Button } from 'antd';
import ProForm, { ProFormSelect } from '@ant-design/pro-form';
import { HOLIDAY_TYPE } from '@/constants/index';
import './index.css';
const { Text } = Typography;

interface ReturnDateConfigurationProps {
  handleSubmit: (data: any) => void;
  company: any;
  loading: boolean;
}
const ReturnDateConfiguration: React.FC<ReturnDateConfigurationProps> = (props) => {
  const { handleSubmit, company, loading } = props;

  const defaultHolidayTypes = HOLIDAY_TYPE.map((type: any) => type.value);

  const [holidayTypeList, setHolidayTypeList] = useState<Array<any>>(defaultHolidayTypes);

  const [days, setDays] = useState<any>({
    sunday: false,
    monday: false,
    tuesday: false,
    wednesday: false,
    thursday: false,
    friday: false,
    saturday: false,
  });
  const [selectedDate, setSelectedDate] = useState<Array<any>>([]);

  const [form] = Form.useForm();

  const toggleOption = (key: any) => {
    const value = days[key];
    const newSelectedDates = Object.assign(days, {
      [key]: value ? false : true,
    });
    let newDate: any;
    if (selectedDate?.includes(key)) {
      newDate = selectedDate.filter((date: string) => {
        return date !== key;
      });
    } else {
      newDate = selectedDate.concat(key);
    }
    setSelectedDate(newDate);
    setDays(newSelectedDates);
  };
  const handleUpdate = () => {
    const nonWorkingDays = Object.keys(days).filter((day: any) => days[day]);
    const configData = {
      holidayTypes: JSON.stringify(holidayTypeList),
      nonWorkingDays: JSON.stringify(nonWorkingDays),
    };
    handleSubmit(configData);
  };
  const updateDaysList = (key: any) => {
    const newSelectedDates = Object.assign(days, {
      [key]: true,
    });
    setDays(newSelectedDates);
  };

  useEffect(() => {
    form.setFieldsValue({
      holidayType: company?.holidayType ? company?.holidayType : defaultHolidayTypes,
    });
    setHolidayTypeList(company?.holidayType);
    setSelectedDate(company?.nonWorkingDay);
    company?.nonWorkingDay?.map((day: any) => {
      updateDaysList(day);
    });
  }, [form, company]);
  return (
    <Card
      title="Return Date Configurations"
      loading={loading}
      headStyle={{
        fontSize: '16pt',
      }}>
      <ProForm submitter={false} form={form}>
        <ProFormSelect
          name="holidayType"
          addonBefore={'Return date to be displayed after:'}
          options={HOLIDAY_TYPE}
          fieldProps={{
            autoFocus: false,
            mode: 'multiple',
            defaultValue: holidayTypeList,
            style: { width: 'fit-content', minWidth: 150 },
            onChange: (values: any) => {
              setHolidayTypeList(values);
            },
          }}
        />
      </ProForm>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {holidayTypeList?.includes('non_working') && (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', paddingBottom: 10 }}>
              <Text>Company Non Working Days</Text>
            </div>
            <div>
              <div className="cat checked">
                <label>
                  <input
                    type={'checkbox'}
                    value="monday"
                    checked={selectedDate?.includes('monday')}
                    onClick={(event: any) => {
                      toggleOption(event?.target?.value);
                    }}
                  />
                  <span>Mon</span>
                </label>
              </div>
              <div className="cat checked">
                <label>
                  <input
                    type={'checkbox'}
                    value="tuesday"
                    checked={selectedDate?.includes('tuesday')}
                    onClick={(event: any) => {
                      toggleOption(event?.target?.value);
                    }}
                  />
                  <span>Tue</span>
                </label>
              </div>
              <div className="cat checked">
                <label>
                  <input
                    type={'checkbox'}
                    value="wednesday"
                    checked={selectedDate?.includes('wednesday')}
                    onClick={(event: any) => {
                      toggleOption(event?.target?.value);
                    }}
                  />
                  <span>Wed</span>
                </label>
              </div>
              <div className="cat checked">
                <label>
                  <input
                    type={'checkbox'}
                    value="thursday"
                    checked={selectedDate?.includes('thursday')}
                    onClick={(event: any) => {
                      toggleOption(event?.target?.value);
                    }}
                  />
                  <span>Thu</span>
                </label>
              </div>
              <div className="cat checked">
                <label>
                  <input
                    type={'checkbox'}
                    value="friday"
                    checked={selectedDate?.includes('friday')}
                    onClick={(event: any) => {
                      toggleOption(event?.target?.value);
                    }}
                  />
                  <span>Fri</span>
                </label>
              </div>
              <div className="cat checked">
                <label>
                  <input
                    type={'checkbox'}
                    value="saturday"
                    checked={selectedDate?.includes('saturday')}
                    onClick={(event: any) => {
                      toggleOption(event?.target?.value);
                    }}
                  />
                  <span>Sat</span>
                </label>
              </div>
              <div className="cat checked">
                <label>
                  <input
                    type={'checkbox'}
                    value="sunday"
                    checked={selectedDate?.includes('sunday')}
                    onClick={(event: any) => {
                      toggleOption(event?.target?.value);
                    }}
                  />
                  <span>Sun</span>
                </label>
              </div>
            </div>
          </>
        )}
        <div style={{ paddingTop: 20 }}>
          <Button type="primary" onClick={handleUpdate}>
            Update
          </Button>
        </div>
      </div>
    </Card>
  );
};
export default ReturnDateConfiguration;

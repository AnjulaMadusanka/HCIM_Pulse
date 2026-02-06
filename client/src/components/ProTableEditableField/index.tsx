import { CheckOutlined, EditOutlined } from '@ant-design/icons';
import { Form, message, Tooltip } from 'antd';
import { useEffect, useState } from 'react';
import Field from '@ant-design/pro-field';

const ProTableEditableField = (props: any) => {
  const { entity, schema, onSave, getOptions, render, handleOnClickEdit } = props;

  const [form] = Form.useForm();

  const [isEditing, setIsEditing] = useState(false);

  const [hasErrors, setHasErrors] = useState(false);

  const value = entity[schema.dataIndex];

  const [newEntity, setNewEntity] = useState({});

  const onChange = (value: any) => {
    const entity = {
      ...value,
    };
    setNewEntity(entity);
  };

  /**
   * @params
   *  entityId: string // id of the updating object
   *  newEntity: keyValueObject //updated values
   *  callBack: ( isSuccess : boolean //true when update success,
   *              updatedValue: any //updated value to override ) => {
   *              } //callback function to identify save success
   **/
  const saveChange = () => {
    onSave(entity.id, newEntity, (isSuccess: boolean, updatedValue: any = null) => {
      setIsEditing(!isSuccess);
      if(isSuccess) {
        setNewEntity({})
      }
      if (updatedValue) {
        form.setFieldsValue(updatedValue);
      }
    });
  };

  const handleSave = () => {
    form.submit();
  };

  useEffect(() => {
    const errors = form.getFieldError(schema.dataIndex);
    setHasErrors(!!errors.length);
  });

  const handleOnClick = () => {
    if(schema.dataIndex === "resourceId" && isEditing) {
      handleOnClickEdit(true)
    }
  }

  return (
    <Form
      form={form}
      layout="inline"
      initialValues={{ [schema.dataIndex]: value }}
      onFinish={saveChange}
      onValuesChange={(evnt) => onChange(evnt)}
      autoComplete="off"
      style={{ display: 'flex' }}
      onClick={() => {
        handleOnClick();
      }}>
      <div style={{ flexGrow: 1 }}>
        <Form.Item
          name={schema.dataIndex}
          rules={schema.formItemProps?.rules}
          required={true}>
          <Field
            style={{ marginBottom: 'unset'}}
            value={value}
            valueType={schema.valueType}
            fieldProps={schema.fieldProps}
            render={render}
            locale="en-US"
            mode={isEditing ? 'edit' : 'read'}
            plain={true}
            request={getOptions}
          />
        </Form.Item>
      </div>

      {isEditing ? (
        <>
          {!hasErrors && (
            <Tooltip title="Save">
              <a onClick={handleSave} style={{ flexGrow: 0, padding: '5px 10px' }}>
                <CheckOutlined style={{ justifySelf: 'flex-end' }} />
              </a>
            </Tooltip>
          )}
        </>
      ) : (
        <Tooltip title="Edit">
          <a style={{ flexGrow: 0, padding: '5px 10px' }}>
            <EditOutlined
              onClick={() => {
                if (entity?.isResigned && entity?.page === 'pipeline') {
                  message.error(
                    'This job cannot be edited as it belongs to a resigned resource'
                  );
                  setIsEditing(false);
                } else {
                  setIsEditing(true);
                }
              }}
              style={{ justifySelf: 'flex-end' }}
            />
          </a>
        </Tooltip>
      )}
    </Form>
  );
};

export default ProTableEditableField;

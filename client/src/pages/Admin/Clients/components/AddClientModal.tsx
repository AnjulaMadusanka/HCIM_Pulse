import React, { useEffect } from "react";
import { Space, Form } from "antd";
import { ModalForm, ProFormText } from "@ant-design/pro-form";

interface AddClientModalProps {
    visible: boolean;
    onCancle: () => void;
    handleSubmit: (values: any) => void;
    client?: any;
    isCreatingOrUpdate?: boolean;
};

export const AddClientModal: React.FC<AddClientModalProps> = (prop) => {
    const {
        visible,
        onCancle,
        handleSubmit,
        client,
        isCreatingOrUpdate
    } = prop;

    const [form] = Form.useForm();
    useEffect(() => {
        form.setFieldsValue({
            clientName: client && client.clientName
        })
    },[client, form ])

    return (
        <Space>
            <ModalForm
                title={client && client.key ? "Edit client" : "Create New Client"}
                visible={visible}
                width={500}
                form={form}
                modalProps={{
                    onCancel: () => {
                        onCancle();
                        form.resetFields();
                    }
                }}
                submitter={{
                    searchConfig: {
                        resetText: "Cancel",
                        submitText: client && client.key ? "Update" : "Save"
                    },
                    submitButtonProps: {
                        size: "middle",
                        loading: isCreatingOrUpdate
                        
                    },
                    resetButtonProps: {
                        onClick: () => {
                            onCancle();
                            form.resetFields();
                        }
                    }
                }}
                onFinish={(values:any) => {
                    handleSubmit(values);
                    form.resetFields();
                    return Promise.resolve();
                }}
            >
                <ProFormText
                    width="lg"
                    label = "Client Name"
                    name = "clientName"
                    placeholder="Client Name"
                    rules={[
                        {
                            required: true,
                            message: 'Client name is mandatory.'
                        }
                    ]}
                />
            </ModalForm>
        </Space>
    )
}
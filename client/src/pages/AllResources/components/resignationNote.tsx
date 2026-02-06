import React, { useEffect } from "react";
import ProForm,{ 
    ModalForm,
    ProFormDatePicker,
    ProFormTextArea,
    ProFormSwitch,
    ProFormRadio
 } from "@ant-design/pro-form";
import { Form } from "antd";
import moment from "moment";
import { RESOURCE_STATUS_OPTIONS } from "@/constants/index";

interface ResignationNote {
    isVisible: boolean;
    onOk: () => void;
    onCancle: () => void;
    handleSubmit: (data: any) => void; 
    rowData: any;
};

export const ResignationNote: React.FC<ResignationNote> = (props) => {
    const {
        isVisible,
        onOk,
        onCancle,
        handleSubmit,
        rowData
    } = props;

    const [form] = Form.useForm();
    useEffect(() => {
        if(rowData?.actionType === "view") {
            form.setFieldsValue({
                statusChangedDate: rowData?.statusChangedDate,
                comments: rowData?.comments,
                isReRecruit: rowData?.isReRecruit,
                statusOption: rowData?.statusOption
            })
        }
    }, [form, rowData])
    return (
        <ModalForm
            title={"Change Status"}
            visible={isVisible}
            form={form}
            width={400}
            modalProps={{
                onOk: () => {
                    onOk();
                },
                onCancel: () => {
                    onCancle();
                    form.resetFields();
                },
                destroyOnClose: true,
                okText: "Save",
            }}
            onFinish = {(values: any) => {
                const resignationDate = {
                    ...rowData,
                    ...values,
                };
                handleSubmit(resignationDate);
                form.resetFields();
                return Promise.resolve();
            }}
        >
        <ProForm.Group>
            <ProFormDatePicker
                label={"Status Changing Date"}
                name={"statusChangedDate"}
                placeholder={moment().format("YYYY/MM/DD")}
                fieldProps={{
                    autoFocus: false,
                }}
            />
        </ProForm.Group>
        <ProForm.Group>
            <ProFormRadio.Group
                name={"statusOption"}
                label={"Status Options"}
                options={RESOURCE_STATUS_OPTIONS}
            />
        </ProForm.Group>
        <ProForm.Group>
            <ProFormTextArea
                label="Comments"
                name={"comments"}
                width="md"
                placeholder={"Comments"}
            />
        </ProForm.Group>
        <ProForm.Group>
            <ProFormSwitch
                name={"isReRecruit"}
                checkedChildren="Yes"
                unCheckedChildren="No"
                addonBefore={"Re-Recruit"}
            />
        </ProForm.Group>
        </ModalForm>
    );
};
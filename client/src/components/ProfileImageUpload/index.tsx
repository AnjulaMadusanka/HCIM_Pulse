import React from 'react';
import { Upload, Modal } from 'antd';
import { RcFile, UploadChangeParam } from 'antd/lib/upload';
import { LoadingOutlined, PlusOutlined } from '@ant-design/icons';

type Props = {
  isVisible: boolean;
  imageUrl: string | ArrayBuffer | null;
  isLoading: boolean;
  onOk: () => void;
  onCancel: () => void;
  beforeUpload: (file: RcFile) => any;
  handleChange: (info: UploadChangeParam) => void;
};
const ProfileImageUpload: React.FC<Props> = ({
  isVisible,
  isLoading,
  imageUrl,
  onOk,
  onCancel,
  beforeUpload,
  handleChange,
}) => {
  const uploadButton = (
    <div>
      {isLoading ? <LoadingOutlined /> : <PlusOutlined />}
      <div style={{ marginTop: 8 }}>Upload</div>
    </div>
  );

  return (
    <Modal title="Upload Profile Picture" visible={isVisible} onOk={onOk} onCancel={onCancel}>
      <Upload
        name="avatar"
        listType="picture-card"
        className="avatar-uploader"
        showUploadList={false}
        beforeUpload={beforeUpload}
        onChange={handleChange}
      >
        {imageUrl ? (
          <img src={imageUrl as string} alt="avatar" style={{ width: '100%' }} />
        ) : (
          uploadButton
        )}
      </Upload>
    </Modal>
  );
};

export default ProfileImageUpload;

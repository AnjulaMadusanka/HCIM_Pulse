import React from 'react';
import { Upload, Button } from 'antd';
import type { RcFile, UploadChangeParam } from 'antd/lib/upload';
import { CameraOutlined } from '@ant-design/icons';
import ImgCrop from 'antd-img-crop';
import 'antd/es/modal/style';
import 'antd/es/slider/style';

type Props = {
  isUpLoading: boolean;
  onOk: () => void;
  beforeUpload: (file: RcFile) => any;
  handleChange?: (info: UploadChangeParam) => void;
};
const ProfileImageUpload: React.FC<Props> = ({
  isUpLoading,
  onOk,
  beforeUpload,
}) => {
  // const uploadButton = (
  //   <div>
  //     {isLoading ? <LoadingOutlined /> : <PlusOutlined />}
  //     <div style={{ marginTop: 8 }}>Upload</div>
  //   </div>
  // );

  return (
    <ImgCrop beforeCrop={beforeUpload} rotate={true} >
      <Upload
        name="avatar"
        className="avatar-uploader"
        showUploadList={false}
        beforeUpload={beforeUpload}
        // onChange={handleChange}
        customRequest={onOk}
      >
        <Button
          type='primary'
          loading={isUpLoading}
          icon={<CameraOutlined />}
        >
          Upload Profile Picture
        </Button>
      </Upload>
    </ImgCrop>
  );
};

export default ProfileImageUpload;

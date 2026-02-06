import React, { useState } from 'react';
import { Upload, Button, message } from 'antd';
import { InboxOutlined, SelectOutlined, UploadOutlined } from '@ant-design/icons';
import axios from 'axios';
import type { RcFile } from 'antd/es/upload/interface';

type Props = {
  type: 'privacyPolicy' | 'termsOfService';
};

const ImageUpload: React.FC<Props> = ({ type }) => {
  const [defaultFileList, setDefaultFileList] = useState([]);
  const [progress, setProgress] = useState(0);
  const [options, setOptions] = useState<any>({});
  const { Dragger } = Upload;
  const uploadImage = async (options: any) => {
    setOptions(options);
  };

  const beforeUpload = (file: RcFile) => {
    const isJpgOrPng = file.type === 'application/msword' || 'text/html';

    const isLt2M = file.size / 1024 / 1024 < 2;
    if (!isLt2M) {
      message.error('Image must smaller than 2MB!');
      setDefaultFileList([]);
    }
    if (file.name.length >= 255) {
      message.error(`The File  name is to long!`);
      setDefaultFileList([]);
    }

    return isJpgOrPng && isLt2M;
  };

  const handleClick = async () => {
    const { onSuccess, onError, onProgress, file } = options;
    if (defaultFileList.length < 0 || !file) {
      return;
    }
    const fmData = new FormData();
    fmData.append('file', file);
    try {
      const config = {
        headers: { 'Content-Type': 'application/json' },
        withCredentials: true,
        onUploadProgress: (event) => {
          const percent = Math.floor((event.loaded / event.total) * 100);
          setProgress(percent);
          if (percent === 100) {
            setTimeout(() => setProgress(0), 1000);
          }
          onProgress({ percent: (event.loaded / event.total) * 100 });
        },
        params: { type },
      };
      await axios
        .post(
          `${REACT_APP_SERVER_HOST}/api/settings/static-file/privacy-policy`,
          fmData,
          config
        )
        .then(() => {
          message.success('Update Sucessfully');
        })
        .catch((err) => {
          message.error('Update Faild!');
        });

      onSuccess('Ok');
      setDefaultFileList([]);
    } catch (err) {
      const error = new Error('Some error');
      onError({ error });
    }
  };

  const handleOnChange = ({ file, fileList, event }: any) => {
    setDefaultFileList(fileList);
  };

  return (
    <div>
      <Dragger
        accept=".html"
        customRequest={uploadImage}
        onChange={handleOnChange}
        beforeUpload={beforeUpload}
        listType="text"
        showUploadList={true}
        fileList={defaultFileList}
        defaultFileList={defaultFileList}
      >
        <p className="ant-upload-drag-icon">
          <InboxOutlined />
        </p>

        <p className="ant-upload-text">Click or drag file to this area to upload</p>
        <p className="ant-upload-hint">Maximum file size : 2mb</p>
        <p className="ant-upload-hint">Allow file types :html</p>
      </Dragger>
      <div style={{ textAlign: 'center' }}>
        {defaultFileList.length >= 1 && (
          <Button
            style={{ marginTop: 15 }}
            onClick={handleClick}
            icon={<UploadOutlined />}>
            Upload
          </Button>
        )}
      </div>
    </div>
  );
};

export default ImageUpload;

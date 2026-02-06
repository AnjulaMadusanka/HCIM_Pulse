import React, { useState } from 'react';
import { Upload, Button, message, Space } from 'antd';
import { InboxOutlined, SelectOutlined, UploadOutlined } from '@ant-design/icons';
import axios from 'axios';
import type { RcFile } from 'antd/es/upload/interface';
import type { Dispatch } from 'umi';
import ImgCrop from 'antd-img-crop';
import 'antd/es/modal/style';
import 'antd/es/slider/style';

type Props = {
  type: 'logo' | 'logo-mini' | 'favicon' | 'logo-side-bar';
  dispatch: Dispatch;
};

const ImageUpload: React.FC<Props> = ({ type, dispatch }) => {
  const { Dragger } = Upload;
  const [defaultFileList, setDefaultFileList] = useState([]);
  const [progress, setProgress] = useState(0);
  const [options, setOptions] = useState({});

  const uploadImage = async (options) => {
    setOptions(options);
  };

  const beforeUpload = (file: RcFile) => {
    const isIco =
      file.type === 'image/vnd.microsoft.icon' || file.type === 'image/x-icon';
    const isJpgOrPng = file.type === 'image/png';
    if (!isJpgOrPng && (type === 'logo' || type === 'logo-mini')) {
      message.error('You can only upload PNG file!');
      setDefaultFileList([]);
      return  Upload.LIST_IGNORE;
    }
    if (!isIco && type === 'favicon') {
      message.error('You can only upload ico file!');
      setDefaultFileList(null);
      return  Upload.LIST_IGNORE;
    }
    const isLt2M = file.size / 1024 / 1024 < 2;
    if (!isLt2M) {
      message.error('Image must smaller than 2MB!');
      setDefaultFileList([]);
      return  Upload.LIST_IGNORE;
    }
    if (file.name.length >= 255) {
      message.error(`The File  name is to long!`);
      setDefaultFileList([]);
      return  Upload.LIST_IGNORE;
    }

    return (isJpgOrPng || isIco) && isLt2M;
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
        .post(`${REACT_APP_SERVER_HOST}/api/theme/static-img/logos`, fmData, config)
        .then(() => {
          message.success('Update Sucessfully');
          dispatch({
            type: 'theme/fetchLogo',
            payload: {},
          });
        })
        .catch(() => {
          message.error('Update Faild!');
        });

      onSuccess('Ok');
      setDefaultFileList([]);
    } catch (err) {
      const error = new Error('Some error');
      onError({ error });
    }
  };

  const handleOnChange = ({ file, fileList, event }) => {
    setDefaultFileList(fileList);
  };

  return (
    <div>
      <ImgCrop rotate={true}>
        <Dragger
          accept="image/*"
          customRequest={uploadImage}
          onChange={handleOnChange}
          beforeUpload={beforeUpload}
          listType="text"
          showUploadList={true}
          fileList={defaultFileList}
          defaultFileList={defaultFileList}>
          <p className="ant-upload-drag-icon">
            <InboxOutlined />
          </p>

          <p className="ant-upload-text">Click or drag file to this area to upload</p>
          <p className="ant-upload-hint">Maximum file size : 2mb</p>
          <p className="ant-upload-hint">
            Allow file types : {type === 'favicon' ? 'ico' : 'png'}
          </p>
        </Dragger>
      </ImgCrop>
      <div style={{ textAlign: 'center' }}>
        {defaultFileList?.length >= 1 && (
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

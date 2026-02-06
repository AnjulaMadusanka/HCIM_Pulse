/**
 * display uploaded file name with file icon related to the filte type
 */
import React from 'react';
import { Typography, Space } from 'antd';
import CSV from '@/assets/fileTypeIcons/csv.svg';

const { Text } = Typography;
interface FileTypeIconProps {
  fileName: string;
  fileType: 'CSV' | 'PDF';
}

export const FileTypeIcon: React.FC<FileTypeIconProps> = (props) => {
  const { fileName, fileType } = props;
  return (
    <Space align='center' direction='vertical'>
      {fileType === 'CSV' ? <img src={CSV} alt="CSV" /> : <img />}
      <Text>{fileName}</Text>
    </Space>
  );
};

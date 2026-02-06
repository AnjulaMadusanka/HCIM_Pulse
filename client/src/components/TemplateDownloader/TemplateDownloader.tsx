/**
 * file template download component 
 * created by- Anjula Madusanka
 */
import React, { ReactNode } from 'react';
import { CSVLink } from 'react-csv';

type TemplateData = {
  label: string;
  value: string;
};
type TemplateHeader = {
  label: string;
  key: string;
};
interface TemplateDownloaderProps {
  type: 'CSV';
  data: TemplateData[];
  name: string | ReactNode;
  fileName: string; //download file name with file extension
}

export const TemplateDownloader: React.FC<TemplateDownloaderProps> = (props) => {
  const { type, data, name, fileName } = props;

  const headers: TemplateHeader[] = data.map((field: TemplateData) => {
    return { label: field.label, key: field.value };
  });

  return (
    <>
      {type === 'CSV' && (
        <CSVLink
          data={[]}
          headers={headers}
          target="_self"
          key={'CSV_downloader'}
          filename={fileName}>
          {name}
        </CSVLink>
      )}
    </>
  );
};

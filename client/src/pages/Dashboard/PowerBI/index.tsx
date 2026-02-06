import React from 'react';
import './style.less';

interface PowerBIDashboardProps {}

const PowerBIDashboard: React.FC<PowerBIDashboardProps> = (props) => {
  return (
    <>
      <iframe
        {...props}
        title={REACT_APP_POWER_BI_TITLE}
        src={REACT_APP_POWER_BI_URL}
        className="iframe"
        loading="lazy"
        frameBorder={0}
      />
    </>
  );
};

export default PowerBIDashboard;

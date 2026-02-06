/**
 * retrning and available page's status legend component
 * created by- anjula madusanka
 */
import React from "react";
import { BorderOutlined, InfoCircleOutlined } from "@ant-design/icons";
import { Tooltip, Typography } from "antd";
const { Text } = Typography;

interface StatusLegendProps {
    statusList: {
        result: any[];
        totalStatus: number;
    };
    placement: string | any;
}

const StatusLegend: React.FC<StatusLegendProps> = (props) => {
    const { statusList, placement } = props;
    return (
        <Tooltip
            placement={placement}
            color="#fff"
            title={
              <>
                <BorderOutlined
                  style={{
                    backgroundColor: '#4f4f4f',
                  }}
                />{' '}
                <Text>Available</Text>
                {statusList?.result?.map((status: any) => {
                  return (
                    <div>
                      <BorderOutlined
                        style={{
                          backgroundColor: `${status.colorCode}`,
                        }}
                      />{' '}
                      <Text> {status.name}</Text>
                    </div>
                  );
                })}
              </>
            }>
            <InfoCircleOutlined />
          </Tooltip>
    )
};
export default StatusLegend;
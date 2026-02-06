import React, { useEffect, useState } from 'react';
import { Button, Col, Popover, Row, Typography } from 'antd';
import { Calendar, momentLocalizer, Views } from 'react-big-calendar';
import moment from 'moment';
import withDragAndDrop, {
  withDragAndDropProps,
} from 'react-big-calendar/lib/addons/dragAndDrop';

import 'react-big-calendar/lib/addons/dragAndDrop/styles.css';
import 'react-big-calendar/lib/css/react-big-calendar.css';

const { Text } = Typography;

moment.locale('en');
const localizer = momentLocalizer(moment);

const DragAndDropCalendar = withDragAndDrop(Calendar);

type FullCalendarProps = {
  DNDProps?: withDragAndDropProps;
  handleMoveEvent: any;
  events: any;
  handleSelectEvent: any;
  handleSelectSlot: any;
  fetchPublicHoliday: (year: number) => void;
  country: any;
  state: any;
};

const FullCalendar: React.FC<FullCalendarProps> = (props) => {
  const {
    DNDProps,
    events,
    handleMoveEvent,
    handleSelectEvent,
    handleSelectSlot,
    fetchPublicHoliday,
    country,
    state,
  } = props;

  const [draggedEvent, setDraggedEvent] = useState({});

  const handleDragStart = (event: any) => {
    setDraggedEvent(event);
  };

  const [selectedYear, setSelectedYear] = useState<number>(moment().year());

  useEffect(() => {
    fetchPublicHoliday(selectedYear);
  }, [selectedYear]);

  const onDropFromOutside = ({ start, end, allDay }: any) => {
    const event = {
      id: draggedEvent.id,
      title: draggedEvent.title,
      type: draggedEvent.type,
      start,
      end,
      allDay: allDay,
    };

    setDraggedEvent(null);
    handleMoveEvent({ event, start, end });
  };

  const style = {
    cursor: 'pointer',
    backgroundColor: '#fff',
    borderLeft: '6px solid',
    borderTop: '1px solid #00000033',
    borderRight: '1px solid #00000033',
    borderBottom: '1px solid #00000033',
    color: '#000000',
    borderRadius: 3,
    paddingLeft: 5,
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  };

  const eventStyleGetter = (event: any, _start: any, _end: any, _isSelected: boolean) => {
    let newStyle = {
      backgroundColor: '#fff',
      color: '#000000',
      border: 'solid',
      borderWidth: '1px 1px 1px 5px',
      borderColor: 'black',
      fontSize: '75%',
      cursor: 'pointer',
      borderRadius: 3,
      paddingLeft: 5,
    };

    if (event?.color) {
      newStyle.borderColor = event?.type === "company_holiday" ? "#DE3D1E" : event?.color;
      newStyle.backgroundColor =
        event?.type === 'public_holiday'
          ? event?.backgroundColor
          : '#ffffff';
    }

    return {
      className: 'abc',
      style: newStyle,
    };
  };

  const returnResource = ({ event: { title, subTitile, type, subdivisions } }: any) => {
    if (type === 'public_holiday') {
      const content = subdivisions.map((name: any) => {
        return <div>{name}</div>;
      });
      if (subdivisions.length > 1) {
        return (
          <Popover
            title={
              <Row style={{ display: 'flex', flexDirection: 'row' }}>
                <Col span={24} style={{ fontWeight: 700 }}>
                  {title}
                </Col>
              </Row>
            }
            content={content}
            trigger="click">
            <Row
              style={{ height: 'fit-content', display: 'flex', flexDirection: 'column' }}>
              <Col span={15}>
                <Text ellipsis={true}>{title}</Text>
              </Col>
              <Col span={9} style={{ color: '#D1960B' }}>
                Multiple States
              </Col>
            </Row>
          </Popover>
        );
      } else {
        return (
          <Row style={{ height: 'fit-content' }}>
            <Col span={15}>
              <Text ellipsis={true}>{title}</Text>
            </Col>
            <Text style={{ color: '#D1960B' }}>{subdivisions[0]}</Text>
          </Row>
        );
      }
    } else {
      return (
        <Row style={{ height: 'fit-content' }}>
          <Col span={15}>
            <Text ellipsis={true}>{title}</Text>
          </Col>
          <Col span={9}>{subTitile}</Col>
        </Row>
      );
    }
  };

  const customToolBar = (event: any) => {
    const gotoNext = () => {
      const currentMonth = event.date;
      const nextMonth = moment(currentMonth).add(1, 'M').startOf('M').toString();
      event.onNavigate('next', nextMonth);
    };
    const gotoBack = () => {
      const currentMonth = event.date;
      const prevMonth = moment(currentMonth).subtract(1, 'M').startOf('M').toString();
      event.onNavigate('back', prevMonth);
    };
    const gotoToday = () => {
      const currentMonth = moment().toString();
      event.onNavigate('back', currentMonth);
    };
    return (
      <Row>
        <Col span={8} style={{ justifyContent: 'left', paddingBottom: 10 }}>
          {country && state ? (
            <div style={{ display: 'flex', flexDirection: 'column'}}>
              <div 
                style={{ 
                  fontSize: 20, 
                  color: '#474747', 
                  marginBottom: "-5px"
                }}
                  >{state}</div>
              <div style={{ fontSize: '14px', color: '#788195' }}>{country}</div>
            </div>
          ) : (
            <Text style={{ fontSize: '25px', color: '#474747' }}>{country}</Text>
          )}
        </Col>
        <Col span={8}>
          <div          
            style={{
              paddingLeft: '42%',
              fontSize: '22px',
              fontWeight: 600,
              color: '#474747',
            }}>
            {event.label}
          </div>
        </Col>
        <Col span={8}>
          <Button.Group style={{ width: '100%', justifyContent: 'right' }}>
            <Button onClick={gotoToday} style={{ color: '#707070', fontSize: '16px', borderRadius: "4px 0px 0px 4px", minHeight: "37px"}}>
              Today
            </Button>
            <Button onClick={gotoBack} style={{ color: '#707070', fontSize: '16px',  minHeight: "37px" }}>
              Back
            </Button>
            <Button onClick={gotoNext} style={{ color: '#707070', fontSize: '16px', borderRadius: "0px 4px 4px 0px",  minHeight: "37px" }}>
              Next
            </Button>
          </Button.Group>
        </Col>
      </Row>
    );
  };
  return (
    <>
      <DragAndDropCalendar
        {...DNDProps}
        onNavigate={(range: any) => {
          let calenderYear: number = moment(range).year();
          if (calenderYear !== selectedYear) {
            setSelectedYear(calenderYear);
          }
        }}
        popup={true}
        selectable={true}
        localizer={localizer}
        // defaultDate={new Date(2015, 3, 12)}
        defaultView={Views.MONTH}
        views={['month']}
        showMultiDayTimes={true}
        style={{ height: 1000 }}
        events={events}
        onEventDrop={handleMoveEvent}
        resizable={false}
        onSelectSlot={handleSelectSlot}
        onSelectEvent={handleSelectEvent}
        // onDragStart={console.log}
        onDropFromOutside={onDropFromOutside}
        handleDragStart={handleDragStart}
        eventPropGetter={eventStyleGetter}
        components={{
          event: returnResource,
          toolbar: customToolBar,
        }}
      />
    </>
  );
};

export default FullCalendar;

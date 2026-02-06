import moment, { Moment } from "moment";

export const convertTimeUnixToCompanyTimezone = (value: number, format: string, companyTimezone: string) => {
    const  momentDateFormat = moment.unix(value);
    const  DateTZdateFormat = moment(momentDateFormat.format('YYYY-MM-DD HH:MM:SS')).tz(
      companyTimezone
    );
    const  date = moment(DateTZdateFormat).format(format);
    return date;
  };

 export const filterJobStatus = (startDate: number, endDate: number, currentDate: number) => {
    if((currentDate >= startDate) && (currentDate <= endDate)) {
      return "Current";
    } else if(startDate > currentDate) {
      return "Future";
    } else if( endDate < currentDate) {
      return "Past";
    } else {
      return;
    }
  };

 export const caluculateContractDaysLeft = (endDate: number, currentDate: number, companyTimezone: string) => {
    const endDateFormat = moment(
      convertTimeUnixToCompanyTimezone(endDate, 'YYYY-MM-DD', companyTimezone),
      'YYYY-MM-DD'
    ).endOf('days');
    const currentDay = moment.unix(currentDate).endOf('days');
    const contractDaysLeft = moment.duration(endDateFormat.diff(currentDay)).asDays();
    return Math.floor(contractDaysLeft);
  };

  /**
   * get days between two dates from preffered  format
   * @param startDate number (timestamp) 
   * @param endDate  number (timestamp)
   * @param format  string 
   */
  export const getDaysBetweenDates = (startDate: Moment, endDate: Moment, format: string, timezone: string) => {
    const start = startDate.clone();
    const dateList: string[] = [];
    
    while (start.isSameOrBefore(endDate)) {
      dateList.push(start.tz(timezone).format(format));
      start.add(1, "days")
    }
    return dateList
  }
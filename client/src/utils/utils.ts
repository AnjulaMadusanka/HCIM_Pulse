import { parse } from 'querystring';
import moment from 'moment-timezone';
import type { RangePickerProps } from 'antd/es/date-picker/generatePicker';
import { getSession } from '@/session/auth';
// import permissions from '../constants/permission'

type RangePickerValue = RangePickerProps<moment.Moment>['value'];

/* eslint no-useless-escape:0 import/prefer-default-export:0 */
const reg =
  /(((^https?:(?:\/\/)?)(?:[-;:&=\+\$,\w]+@)?[A-Za-z0-9.-]+(?::\d+)?|(?:www.|[-;:&=\+\$,\w]+@)[A-Za-z0-9.-]+)((?:\/[\+~%\/.\w-_]*)?\??(?:[-\+=&;%@.\w_]*)#?(?:[\w]*))?)$/;

export const isUrl = (path: string): boolean => reg.test(path);

export const isAntDesignPro = (): boolean => {
  if (ANT_DESIGN_PRO_ONLY_DO_NOT_USE_IN_YOUR_PRODUCTION === 'site') {
    return true;
  }
  return window.location.hostname === 'preview.pro.ant.design';
};

// 给官方演示站点用，用于关闭真实开发环境不需要使用的特性
export const isAntDesignProOrDev = (): boolean => {
  const { NODE_ENV } = process.env;
  if (NODE_ENV === 'development') {
    return true;
  }
  return isAntDesignPro();
};

export const getPageQuery = () => parse(window.location.href.split('?')[1]);

/**
 * Format bytes as human-readable text.
 *
 * @param bytes Number of bytes.
 * @param isSIUnits True to use metric (SI) units, aka powers of 1000. False to use
 *           binary (IEC), aka powers of 1024.
 * @param numberOfDecimal Number of decimal places to display.
 *
 * @return Formatted string.
 */
export const toHumanReadable = (
  bytes: number,
  isSIUnits: boolean = false,
  numberOfDecimal: number = 1
): string => {
  const thresh = isSIUnits ? 1000 : 1024;

  if (Math.abs(bytes) < thresh) {
    return `${bytes} B`;
  }

  const units = isSIUnits
    ? ['kB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB']
    : ['KiB', 'MiB', 'GiB', 'TiB', 'PiB', 'EiB', 'ZiB', 'YiB'];
  let selectedUnit = -1;
  const decimalPlacesCount = 10 ** numberOfDecimal;

  do {
    bytes /= thresh;
    ++selectedUnit;
  } while (
    Math.round(Math.abs(bytes) * decimalPlacesCount) / decimalPlacesCount >= thresh &&
    selectedUnit < units.length - 1
  );

  return `${bytes.toFixed(numberOfDecimal)} ${units[selectedUnit]}`;
};

/**
 * Text to shorten by cutting off
 *
 * @param text Original text.
 * @param max Maximum length.
 * @param suffix Ending sufix.
 *
 * @return Shortened string.
 */
export const truncate = (text: string, max: number = 25, suffix: string = ' ...') =>
  text.length < max ? text : text.slice(0, max - suffix.length).concat(suffix);

/**
 * Converts byte array buffer to data uri.
 * @param arrayBuffer - byte array buffer
 *                      ex: <Buffer 2f 39 ... 26174 more bytes>
 */
export const bufferToDataURI = (arrayBuffer: any, contentType: any): string => {
  if (!arrayBuffer) {
    return '';
  }
  const base64String = Buffer.from(arrayBuffer).toString('base64');
  return `data: ${contentType};base64,${base64String}`;
};

export const fixedZero = (val: number) => {
  return val * 1 < 10 ? `0${val}` : val;
};

export const getCurrentTimeDistance = (
  type: 'today' | 'week' | 'month' | 'three_months' | 'year'
): RangePickerValue => {
  const now = new Date();
  const oneDay = 1000 * 60 * 60 * 24;

  if (type === 'today') {
    now.setHours(0);
    now.setMinutes(0);
    now.setSeconds(0);
    return [moment(now), moment(now.getTime() + (oneDay - 1000))];
  }

  if (type === 'week') {
    let day = now.getDay();
    now.setHours(0);
    now.setMinutes(0);
    now.setSeconds(0);

    if (day === 0) {
      day = 6;
    } else {
      day -= 1;
    }

    const beginTime = now.getTime() - day * oneDay;

    return [moment(beginTime), moment(beginTime + (7 * oneDay - 1000))];
  }
  const year = now.getFullYear();

  if (type === 'month') {
    const month = now.getMonth();
    const nextDate = moment(now).add(1, 'months');
    const nextYear = nextDate.year();
    const nextMonth = nextDate.month();

    return [
      moment(`${year}-${fixedZero(month + 1)}-01 00:00:00`),
      moment(
        moment(`${nextYear}-${fixedZero(nextMonth + 1)}-01 00:00:00`).valueOf() - 1000
      ),
    ];
  }

  return [moment(`${year}-01-01 00:00:00`), moment(`${year}-12-31 23:59:59`)];
};

export const getTimeDistanceFromNow = (
  type: 'today' | 'week' | 'month' | 'three_months' | 'year'
): RangePickerValue => {
  const CURRENT_DAY_START = moment().startOf('day');
  const CURRENT_DAY_END = moment().endOf('day');
  const A_WEEK_OLD = moment().clone().subtract(7, 'days').startOf('day');
  const A_MONTH_OLD = moment().clone().subtract(30, 'days').startOf('day');
  const A_THREE_MONTH_OLD = moment().clone().subtract(90, 'days').startOf('day');
  const A_YEAR_OLD = moment().clone().subtract(365, 'days').startOf('day');

  if (type === 'today') {
    return [CURRENT_DAY_START, CURRENT_DAY_END];
  }

  if (type === 'week') {
    return [A_WEEK_OLD, CURRENT_DAY_END];
  }

  if (type === 'three_months') {
    return [A_THREE_MONTH_OLD, CURRENT_DAY_END];
  }

  if (type === 'month') {
    return [A_MONTH_OLD, CURRENT_DAY_END];
  }

  if (type === 'year') {
    return [A_YEAR_OLD, CURRENT_DAY_END];
  }

  return [null, null];
};

export const getTimeRageTypeFromNow = (
  rangePickerValue: RangePickerValue
): 'today' | 'week' | 'month' | 'three_months' | 'year' | '' => {
  const CURRENT_DAY_END = moment().endOf('day');
  const start = rangePickerValue && rangePickerValue[0];
  const end = rangePickerValue && rangePickerValue[1];
  if (!start || !end) {
    return '';
  }

  if (end > CURRENT_DAY_END) {
    return '';
  }

  const diffInDays = end.diff(start, 'days');

  switch (diffInDays) {
    case 0:
      return 'today';
      break;
    case 7:
      return 'week';
      break;
    case 30:
      return 'month';
      break;
    case 90:
      return 'three_months';
      break;
    case 365:
      return 'year';
      break;
    default:
      return '';
  }
};

// export const isAuthorized = (
//   roleName: 'ADMIN'|'MANAGER',
//   type: 'JOB'|'CHECKLIST'|'QUERY'|'DELIVERABLES',
//   state: string,
//   permission: 'VIEW'|'EDIT'|'DELETE'|'RE_ASSIGN'
//   ): boolean => {
//     const permissionList =  permissions[roleName][type][state];
//     if (permissionList && permissionList.includes(permission)) {
//       return true
//     }
//     return false;
// }

export const isAuthorized = (
  object: 'JOB' | 'CHECKLIST' | 'QUERY' | 'DELIVERABLES' | 'COMMENTS' | 'TIMELINE',
  stateId: string,
  permission: 'VIEW' | 'EDIT' | 'DELETE' | 'RE_ASSIGN',
  permissions: any
): boolean => {
  const objectPermissions = permissions
    .filter(
      (element: any) => element.object === object && element.permission === permission
    )
    .map((element: any) => element.states);
  if (!objectPermissions && !objectPermissions.length) {
    return false;
  }

  const permissionList = objectPermissions.reduce((acc: any, obj: any) => {
    return acc.concat(obj);
  }, []);
  if (permissionList && permissionList.includes(stateId)) {
    return true;
  }
  return false;
};

export const AtoB = (encoded: string): string => {
  return Buffer.from(encoded, 'base64').toString();
};

/*
*** This code blocks reffer from https://stackoverflow.com/questions/24025165/simulating-a-mousedown-click-mouseup-sequence-in-tampermonkey

*** Prevent idle  when upload large file => (fix for auto logout when idle time exceed)
*/
export const trigerMouseEvent = () => {
  console.log('triggerrd...');
  const targetNode = document.getElementById('root');
  // console.log('...', targetNode);
  if (targetNode) {
    // --- Simulate a natural mouse-click sequence.
    fireEvent(targetNode, 'mousedown');
  } else console.log('*** Target node not found!');

  // function triggerMouseEvent(node: any, eventType: any) {
  //   const clickEvent = document.createEvent('MouseEvents');
  //   console.log('..clickEvent.', clickEvent);
  //   clickEvent.initEvent(eventType, true, true);
  //   node.dispatchEvent(clickEvent);
  // }
};
/*
 **
 * Fire an event handler to the specified node. Event handlers can detect that the event was fired programatically
 * by testing for a 'synthetic=true' property on the event object
 * @param {HTMLNode} node The node to fire the event handler on.
 * @param {String} eventName The name of the event without the "on" (e.g., "focus")
 */
function fireEvent(node, eventName) {
  console.log('fireEvent...');
  // Make sure we use the ownerDocument from the provided node to avoid cross-window problems
  let doc;
  if (node.ownerDocument) {
    doc = node.ownerDocument;
  } else if (node.nodeType == 9) {
    // the node may be the document itself, nodeType 9 = DOCUMENT_NODE
    doc = node;
  } else {
    throw new Error('Invalid node passed to fireEvent: ' + node.id);
  }

  if (node.dispatchEvent) {
    // Gecko-style approach (now the standard) takes more work
    let eventClass = '';

    // Different events have different event classes.
    // If this switch statement can't map an eventName to an eventClass,
    // the event firing is going to fail.
    switch (eventName) {
      case 'click': // Dispatching of 'click' appears to not work correctly in Safari. Use 'mousedown' or 'mouseup' instead.
      case 'mousedown':
      case 'mouseup':
        eventClass = 'MouseEvents';
        break;

      case 'focus':
      case 'change':
      case 'blur':
      case 'select':
        eventClass = 'HTMLEvents';
        break;

      default:
        throw "fireEvent: Couldn't find an event class for event '" + eventName + "'.";
        break;
    }
    const event = doc.createEvent(eventClass);
    event.initEvent(eventName, true, true); // All events created as bubbling and cancelable.

    event.synthetic = true; // allow detection of synthetic events
    // The second parameter says go ahead with the default action
    node.dispatchEvent(event, true);
  } else if (node.fireEvent) {
    // IE-old school style, you can drop this if you don't need to support IE8 and lower
    let event = doc.createEventObject();
    event.synthetic = true; // allow detection of synthetic events
    node.fireEvent('on' + eventName, event);
  }
}

export const getMonthsList = (): { label: string; value: string }[] => {
  const months = Array.apply(0, Array(12)).map((_, i) => {
    return {
      value: (i + 1).toString(),
      label: moment().month(i).format('MMMM'),
    };
  });
  return months;
};

export const getYearsList = (): { label: string; value: string }[] => {
  const years: { label: string; value: string }[] = [];
  const startFrom = 2016;
  for (let i = 0; i < 105; i++) {
    years.push({
      label: (startFrom + i).toString(),
      value: (startFrom + i).toString(),
    });
  }

  return years;
};

export const updateTablePreference = (table: string, preference: {}) => {
  const user = getSession();
  const currentState = localStorage.getItem('PREFERENCES');
  const pref = currentState ? JSON.parse(currentState) : {};

  pref[user.id] = { ...pref[user.id], [table]: preference };
  localStorage.setItem('PREFERENCES', JSON.stringify(pref));
};

export const getTablePreference = (table: string, defaultConf: {}) => {
  const user = getSession();
  const currentState = localStorage.getItem('PREFERENCES');
  const pref = currentState ? JSON.parse(currentState) : null;

  return pref && pref[user.id] && pref[user.id][table]
    ? pref[user.id][table]
    : defaultConf;
};

export const convertTimeUnixToCompanyTimezone = (value: number, format: string) => {
  const SESSION = getSession();
  const  momentDateFormat = moment.unix(value);
  const  DateTZdateFormat = moment(momentDateFormat.format('YYYY-MM-DD HH:MM:SS')).tz(
    SESSION.companyTimezone
  );
  const  date = moment(DateTZdateFormat).format(format);
  return date;
};

export const updateTableConfig = (table: string, configurations: any) => {
  const user = getSession();
  const currentConfigs = localStorage.getItem('TABLE_CONFIG');
  const config = currentConfigs ? JSON.parse(currentConfigs) : {};
  
  config[user.id] = { ...config[user.id], [table]: configurations };
  localStorage.setItem('TABLE_CONFIG', JSON.stringify(config));
};

export const getTableConfig = (table: string, defaultConf: {}) => {
  const user = getSession();
  const currentConfig = localStorage.getItem('TABLE_CONFIG');
  const config = currentConfig ? JSON.parse(currentConfig) : null;

  return config && config[user.id] && config[user.id][table]
    ? config[user.id][table]
    : defaultConf;
};
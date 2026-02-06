import { useEffect, useState } from 'react';
import { login as authenticate, logout as logoutSession } from '@/services/login';
import { pick, isUndefined, isNull, isEmpty } from 'lodash';
// import { setAuthority } from '@/utils/authority';

import { USER_ROLES, SESSION_KEY } from '@/constants';
// import Cookies from 'js-cookie';
// import { AtoB } from '@/utils/utils';

type roleTypes = keyof typeof USER_ROLES;

export interface IAuthParams {
  email: string;
  password: string;
}

interface ILoginResponseData {
  token: string;
  user: Record<string, any>;
}

// interface ILoginResponse {
//   error?: boolean;
//   message?: string;
//   data: ILoginResponseData;
// }

export interface ICompany {
  id: string;
  name: string;
  email: string;
  configurationId: string | null;
  timezone: string;
}

export interface IUserSession {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  isActiveAccount: boolean;
  isActive: boolean;
  token: string;
  role: {
    id: string;
    name: roleTypes;
    permissions: any;
    description: string;
  } | null;
  profileImage: string;
  permissionData: any;
  companyTimezone: string;
}

export let authenticated = false; // Current authentication status of the logged in user

export const userSession: IUserSession = {
  id: '',
  email: '',
  firstName: '',
  lastName: '',
  isActiveAccount: false,
  isActive: false,
  token: '',
  role: {
    id: '',
    name: 'MANAGER',
    permissions: '',
    description: '',
  },
  profileImage: '',
  permissionData: [],
  companyTimezone: '',
};

// type TUserRoles = 'ADMIN' | 'MANAGER';
export let userRoleType: string; //  Role type of the logged in user

/**
 * Updates the global scope user object with session data.
 * @param session - session object.
 */
const updateUserSession = (session: Record<string, any>) => {
  userSession.id = session && session.id ? session.id : '';
  userSession.email = session && session.email ? session.email : '';
  userSession.firstName = session && session.firstName ? session.firstName : '';
  userSession.lastName = session && session.lastName ? session.lastName : '';
  userSession.isActiveAccount = !!(session && session.isActiveAccount);
  userSession.isActive = !!(session && session.isActive);
  userSession.token = session && session.token ? session.token : '';
  userSession.role = session && session.role ? session.role : '';
  userSession.permissionData =
    session && session.permissionData ? session.permissionData : {};
  userSession.companyTimezone = session && session.companyTimezone ? session.companyTimezone : "";
};

/**
 * Creates a session object in localstorage.
 * @param responseData - Response Data from authentication
 */
const createSession = (responseData: ILoginResponseData) => {
  const { user } = pick(responseData, ['user']);
  const session = { ...user };
  updateUserSession(session);
  localStorage.setItem(SESSION_KEY, JSON.stringify(userSession));
  authenticated = true;
  userRoleType = String(user.role.name);
};

/**
 * Returns the session object stored in localStorage
 */
export const getSession = (): any => {
  // const payload: any = Cookies.get('payload')
  // if (payload && !isNull(payload)) {
  //   const sessionJson = JSON.parse(AtoB(payload));
  //   return sessionJson;
  // }
  // return null;

  const sessionJson: any = localStorage.getItem(SESSION_KEY);
  if (sessionJson && !isNull(sessionJson)) {
    const session = JSON.parse(sessionJson);
    return session;
  }
  return userSession;
};

/**
 * Login authentication function
 * @param authParams - email, password contained object
 */
export const login = async (authParams: IAuthParams) => {
  try {
    const response: any = await authenticate(authParams);
    const { data } = response.data;
    if (response.status === 200 && response.data && data) {
      createSession(data);
    }
    return response;
  } catch (error) {
    return error;
  }
};

/**
 * Erase all keys of global scope user object
 */
const deleteUserSessionKeys = () => {
  for (const prop of Object.getOwnPropertyNames(userSession)) {
    delete userSession[prop];
  }
};

/**
 * Remove session object localStorage data on logout.
 */
export const logout = async () => {
  deleteUserSessionKeys();
  localStorage.removeItem(SESSION_KEY);
  // Cookies.remove('payload')
  await logoutSession();
  authenticated = false;
};

/**
 * Checks if token exists in localstorage & updates authenticated flag.
 */
export const checkAuth = () => {
  const session = getSession();
  if (!isEmpty(session.id)) {
    authenticated = true;
  } else {
    authenticated = false;
  }
  return authenticated;
  // if (session && !isUndefined(session)) {
  //   authenticated = !!(session.hasOwnProperty('token') && session.token);
  // } else {
  //   authenticated = false;
  // }
  // return authenticated;
};

/**
 * Returns the user role.
 */
export const userRole = (): string => {
  const session = getSession();
  let ROLE = '';

  if (session && !isUndefined(session)) {
    ROLE = session.role && session.role.name ? session.role.name : USER_ROLES.ADMIN;
  } else {
    ROLE = USER_ROLES.MANAGER;
  }
  return ROLE;
};

/**
 * Check & update the use role type
 */
export const checkUserRole = () => {
  userRoleType = userRole();
};

/**
 * Returns the auth JWT token
 * @param isBearerToken - Flag to determine whether to return in "Bearer {TOKEN}" format.
 */
export const getAuthToken = (isBearerToken: boolean = false) => {
  const session = getSession();
  const token = session && session.hasOwnProperty('token') ? session.token : '';
  // if (!isBearerToken) {
  //   return token;
  // }
  return `Bearer ${token}`;
};

/**
 * React hook to handle session from browser storage
 * @param sessionKey - Browser storage key. Default is set to the key `user-session`
 * @returns If there is a session in your browser storage then it will be returned. If there is no session, it will return null.
 *
 * Usage - This hook is useful in scenarios where you need to listen to session changes in functional components
 *
 * import { useSession } from "session/auth";
 *
 * ...
 * <FC>
 *  const { session } = useSession();
 * </FC>
 */
export const useSession = () => {
  const [state, setState] = useState<IUserSession>(getSession);

  const syncState = (event: StorageEvent) => {
    if (event.key === SESSION_KEY) {
      setState(getSession);
    }
  };

  /**
   * Muatate/update session key
   * @param key = Session key to be updated
   * @param value = Updating value
   */
  const updateSessionKey = (key: keyof IUserSession, value: any) => {
    const sessionObject = state;
    sessionObject[`${key}`] = value;
    /* TODO : update cookie payload */
    // localStorage.setItem(SESSION_KEY, JSON.stringify(sessionObject));
  };

  useEffect(() => {
    // window.addEventListener('storage', syncState);
    return () => {
      // window.removeEventListener('storage', syncState);
    };
  }, []);

  return { session: state, updateSessionKey };
};

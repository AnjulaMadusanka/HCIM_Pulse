import type { MenuDataItem, Settings as ProSettings } from '@ant-design/pro-layout';
import { GlobalModelState } from './global';
import { UserModelState } from './user';
import type { RoleModelState } from './role';
import type { StateType } from './login';
import type { credentialModalState } from './credential';
import type { ThemeModelType } from './theme';
import type { ClientModelState } from './client';
import type { DivisionModelState } from './division';
import type { SkillModelState } from './skill';
import type { LevelModelState } from './level';
import { StatusModelState } from './status';
import { CompanyModelState } from './company';
import { LeaveModelState, TargetModelState } from './leave';
import { ResourceModelState } from './resource';
import { TargetModelState } from './target';
import { JobModelState } from './job';
import { HolidayModelState } from './holiday';
import { ReportModelState } from './report';
import { EmpTypeModelState } from './type';

export { GlobalModelState, UserModelState };

export type Loading = {
  global: boolean;
  effects: Record<string, boolean | undefined>;
  models: {
    global?: boolean;
    menu?: boolean;
    setting?: boolean;
    user?: boolean;
    holiday?: boolean;
    login?: boolean;
    role?: boolean;
    division?: boolean;
    skill?: boolean;
    client?: boolean;
    level?: boolean;
    status?: boolean;
    company?: boolean;
    target?: boolean;
    resource?: boolean;
    job?: boolean;
    report?: boolean;
    leave?: boolean;
    type?: boolean;
  };
};

export type ConnectState = {
  global: GlobalModelState;
  loading: Loading;
  settings: ProSettings;
  user: UserModelState;
  holiday: HolidayModelState;
  role: RoleModelState;
  login: StateType;
  credential: credentialModalState;
  theme: ThemeModelType;
  division: DivisionModelState;
  skill: SkillModelState;
  level: LevelModelState;
  client: ClientModelState;
  status: StatusModelState;
  company: CompanyModelState;
  target: TargetModelState;
  resource: ResourceModelState;
  job: JobModelState;
  report: ReportModelState;
  leave: LeaveModelState;
  type: EmpTypeModelState;
};

export type Route = {
  routes?: Route[];
} & MenuDataItem;

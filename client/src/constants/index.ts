/*
 * User Roles
 */
export const USER_ROLES = {
  ADMIN: 'ADMIN',
  MANAGER: 'MANAGER',
};

export const SESSION_KEY = 'SESSION_KEY';

export const JOB_TYPES = [
  {
    label: 'Show Current Jobs',
    value: 'currentJobs',
  },
  {
    label: 'Show Future Jobs',
    value: 'futureJobs',
  },
  {
    label: 'Show Past Jobs',
    value: 'pastJobs',
  },
  {
    label: 'Show All Jobs',
    value: 'allJobs',
  },
];

export const SHORE_TYPE = [
  {
    label: 'Onshore',
    value: 'onshore',
  },
  {
    label: 'Offshore',
    value: 'offshore',
  },
];

export const RESOURCE_CONTRACT_TYPE = [
  { value: 'contractor_daily_rate', label: 'Contractor Daily Rate' },
  { value: 'fte_package', label: 'FTE Package' },
];

export const RESOURCE_TYPE = [
  { value: "active_resources", label: "Active Resources" },
  { value: "resigned_resources", label: "Unavailable Resources" }
];
export const REMOTE_WORKING = [
  { value: "restricted", label: "Restricted"},
  { value: "hybrid", label: "Hybrid"},
  { value: "allowed", label: "Allowed"}
];
export const HOLIDAY_TYPE = [
  { value: "company", label: "Company Holidays"},
  { value: "non_working", label: "Non-working days"},
  { value: "public", label: "Public Holidays"}
]
export const RESOURCE_STATUS_OPTIONS = [
  { value: "resigned", label: "Resigned"},
  { value: "contract_ended", label: "Contract Ended"},
  { value: "terminated", label: "Terminated"}
]

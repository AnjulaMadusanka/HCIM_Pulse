import { DATABASE_MODEL } from "../constants";

import ROLE from "./role";
import PERMISSION from "./permission";
import ROLE_PERMISSION from "./role_permission";
import USER from "./user";
import DIVISION from "./division";
import SKILL from "./skill";
import LEVEL from "./level";
import CLIENT from "./client";
import RESOURCE from "./resource";
import RESOURCE_SKILL from "./resource_skill";
import HOLIDAY from "./holiday";
import STATUS from "./status";
import COMPANY from "./company";
import TARGET from "./target";
import JOB from "./job";
import JOB_RESOURCE from "./job_resource";
import JOB_SKILL from "./job_skill";
import LEAVE from "./leave";
import EMPLOYEE_TYPE from "./employee_type";
import AUDIT from "./audit";

const MODEL_META_REGISTER = {
    [`${DATABASE_MODEL.ROLE}`]: ROLE,
    [`${DATABASE_MODEL.PERMISSION}`]: PERMISSION,
    [`${DATABASE_MODEL.ROLE_PERMISSION}`]: ROLE_PERMISSION,
    [`${DATABASE_MODEL.USER}`]: USER,
    [`${DATABASE_MODEL.DIVISION}`]: DIVISION,
    [`${DATABASE_MODEL.SKILL}`]: SKILL,
    [`${DATABASE_MODEL.LEVEL}`]: LEVEL,
    [`${DATABASE_MODEL.CLIENT}`]: CLIENT,
    [`${DATABASE_MODEL.RESOURCE}`]: RESOURCE,
    [`${DATABASE_MODEL.RESOURCE_SKILL}`]: RESOURCE_SKILL,
    [`${DATABASE_MODEL.HOLIDAY}`]: HOLIDAY,
    [`${DATABASE_MODEL.STATUS}`]: STATUS,
    [`${DATABASE_MODEL.COMPANY}`]: COMPANY,
    [`${DATABASE_MODEL.TARGET}`]: TARGET,
    [`${DATABASE_MODEL.JOB}`]: JOB,
    [`${DATABASE_MODEL.JOB_RESOURCE}`]: JOB_RESOURCE,
    [`${DATABASE_MODEL.JOB_SKILL}`]: JOB_SKILL,
    [`${DATABASE_MODEL.LEAVE}`]: LEAVE,
    [`${DATABASE_MODEL.EMPLOYEE_TYPE}`]: EMPLOYEE_TYPE,
    [`${DATABASE_MODEL.AUDIT}`]: AUDIT,
};

export default MODEL_META_REGISTER;

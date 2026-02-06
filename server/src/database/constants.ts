import { KeyValueObject } from "common";

export type DBModelNames =
    | "ROLE"
    | "PERMISSION"
    | "USER"
    | "ROLE_PERMISSION"
    | "DIVISION"
    | "SKILL"
    | "LEVEL"
    | "CLIENT"
    | "RESOURCE"
    | "RESOURCE_SKILL"
    | "HOLIDAY"
    | "STATUS"
    | "COMPANY"
    | "TARGET"
    | "JOB"
    | "JOB_SKILL"
    | "JOB_RESOURCE"
    | "LEAVE"
    | "EMPLOYEE_TYPE"
    | 'AUDIT';

type DBModel = {
    [key in DBModelNames]: string;
};

export const DEFAULT_PAGINATION_LIMIT = 10;

/**
 * Database models / table names
 */
export const DATABASE_MODEL: DBModel = {
    ROLE: "role",
    PERMISSION: "permission",
    USER: "user",
    ROLE_PERMISSION: "role_permission",
    DIVISION: "division",
    SKILL: "skill",
    LEVEL: "level",
    CLIENT: "client",
    RESOURCE: "resource",
    RESOURCE_SKILL: "resource_skill",
    HOLIDAY: "holiday",
    STATUS: "status",
    COMPANY: "company",
    TARGET: "target",
    JOB: "job",
    JOB_SKILL: "job_skill",
    JOB_RESOURCE: "job_resource",
    LEAVE: "leave",
    EMPLOYEE_TYPE: "employee_type",
    AUDIT: "audit"
};

/*
 * Database model and table mixins
 */
export const DB_MIXINS: KeyValueObject = {
    CREATED_AT: "createdAt",
    UPDATED_AT: "updatedAt",
    CREATED_BY: "createdBy",
    UPDATED_BY: "updatedBy",
    DELETED_AT: "deletedAt",
    DELETED_BY: "deletedBy",
};

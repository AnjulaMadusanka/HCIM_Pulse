import { DATABASE_MODEL } from "../constants";
import { KeyValueObject } from "common";

export const initializeAssociations = (
    MODEL_STORE: KeyValueObject
): KeyValueObject => {
    /*
     * user-role associations (1:1)
     */
    MODEL_STORE[DATABASE_MODEL.USER].belongsTo(
        MODEL_STORE[DATABASE_MODEL.ROLE],
        {
            foreignKey: "roleId",
        }
    );
    MODEL_STORE[DATABASE_MODEL.ROLE].hasOne(MODEL_STORE[DATABASE_MODEL.USER], {
        foreignKey: "roleId",
    });

    /**
     * role-permission association (m:n)
     */
    MODEL_STORE[DATABASE_MODEL.PERMISSION].belongsToMany(
        MODEL_STORE[DATABASE_MODEL.ROLE],
        {
            through: MODEL_STORE[DATABASE_MODEL.ROLE_PERMISSION],
            as: "role",
            foreignKey: "permission_id",
        }
    );
    MODEL_STORE[DATABASE_MODEL.ROLE].belongsToMany(
        MODEL_STORE[DATABASE_MODEL.PERMISSION],
        {
            through: MODEL_STORE[DATABASE_MODEL.ROLE_PERMISSION],
            as: "permission",
            foreignKey: "roleId",
            // foreignKey: "role_id", //TODO This is breake while getting role permssion
        }
    );

    /*
     * job-client associations (1:1)
     */
    MODEL_STORE[DATABASE_MODEL.JOB].belongsTo(
        MODEL_STORE[DATABASE_MODEL.CLIENT],
        {
            foreignKey: "clientId",
        }
    );
    MODEL_STORE[DATABASE_MODEL.CLIENT].hasOne(MODEL_STORE[DATABASE_MODEL.JOB], {
        foreignKey: "clientId",
    });

    /*
     * job-status associations (1:1)
     */
    MODEL_STORE[DATABASE_MODEL.JOB].belongsTo(
        MODEL_STORE[DATABASE_MODEL.STATUS],
        {
            foreignKey: "statusId",
        }
    );
    MODEL_STORE[DATABASE_MODEL.STATUS].hasMany(
        MODEL_STORE[DATABASE_MODEL.JOB],
        {
            foreignKey: "statusId",
        }
    );

    /*
     * job-user associations (1:1)
     */
    MODEL_STORE[DATABASE_MODEL.JOB].belongsTo(
        MODEL_STORE[DATABASE_MODEL.USER],
        {
            foreignKey: "accountManagerId",
            as: "accountManager",
        }
    );
    MODEL_STORE[DATABASE_MODEL.USER].hasMany(MODEL_STORE[DATABASE_MODEL.JOB], {
        foreignKey: "accountManagerId",
    });

    /**
     * job-resources association (m:n)
     */
    MODEL_STORE[DATABASE_MODEL.RESOURCE].belongsToMany(
        MODEL_STORE[DATABASE_MODEL.JOB],
        {
            through: MODEL_STORE[DATABASE_MODEL.JOB_RESOURCE],
            as: "jobs",
            foreignKey: "resourceId",
        }
    );
    MODEL_STORE[DATABASE_MODEL.JOB].belongsToMany(
        MODEL_STORE[DATABASE_MODEL.RESOURCE],
        {
            through: MODEL_STORE[DATABASE_MODEL.JOB_RESOURCE],
            as: "resources",
            foreignKey: "jobId",
        }
    );

    /**
     * job-skills association (m:n)
     */
    MODEL_STORE[DATABASE_MODEL.SKILL].belongsToMany(
        MODEL_STORE[DATABASE_MODEL.JOB],
        {
            through: MODEL_STORE[DATABASE_MODEL.JOB_SKILL],
            as: "jobs",
            foreignKey: "skillId",
        }
    );
    MODEL_STORE[DATABASE_MODEL.JOB].belongsToMany(
        MODEL_STORE[DATABASE_MODEL.SKILL],
        {
            through: MODEL_STORE[DATABASE_MODEL.JOB_SKILL],
            as: "skills",
            foreignKey: "jobId",
        }
    );

    /*
     * resource-division (1:m) association
     */
    MODEL_STORE[DATABASE_MODEL.RESOURCE].belongsTo(
        MODEL_STORE[DATABASE_MODEL.DIVISION],
        { foreignKey: "divisionId" }
    );
    MODEL_STORE[DATABASE_MODEL.DIVISION].hasMany(
        MODEL_STORE[DATABASE_MODEL.RESOURCE],
        { foreignKey: "divisionId" }
    );

    /*
     * resource-level (1:m) association
     */
    MODEL_STORE[DATABASE_MODEL.RESOURCE].belongsTo(
        MODEL_STORE[DATABASE_MODEL.LEVEL],
        { foreignKey: "levelId" }
    );
    MODEL_STORE[DATABASE_MODEL.LEVEL].hasMany(
        MODEL_STORE[DATABASE_MODEL.RESOURCE],
        { foreignKey: "levelId" }
    );

    // fetch single resource with many jobs
    /*
     * job-resource resource (1:m) association
     */
    MODEL_STORE[DATABASE_MODEL.RESOURCE].hasMany(
        MODEL_STORE[DATABASE_MODEL.JOB_RESOURCE],
        { foreignKey: "resourceId", as: "resourceJobs" }
    );
    /*
     * job-resource job (1:1) association
     */
    MODEL_STORE[DATABASE_MODEL.JOB_RESOURCE].belongsTo(
        MODEL_STORE[DATABASE_MODEL.JOB],
        { foreignKey: "jobId", as: "job" }
    );
    //

    // fetch single job with many resources
    /*
    //  * job-resource job (1:m) association
    //  */
    // MODEL_STORE[DATABASE_MODEL.JOB].hasMany(
    //     MODEL_STORE[DATABASE_MODEL.JOB_RESOURCE],
    //     { foreignKey: "jobId", as: "jobResources" }
    // );
    // /*
    //  * job-resource resource (1:1) association
    //  */
    // MODEL_STORE[DATABASE_MODEL.JOB_RESOURCE].belongsTo(
    //     MODEL_STORE[DATABASE_MODEL.RESOURCE],
    //     { foreignKey: "resourceId", as: "resource" }
    // );
    //

    // fetch single resource with many skills
    /*
     * resource resource-skill (1:m) association
     */
    MODEL_STORE[DATABASE_MODEL.RESOURCE].hasMany(
        MODEL_STORE[DATABASE_MODEL.RESOURCE_SKILL],
        { foreignKey: "resourceId", as: "resourceSkills" }
    );
    /*
     * resource-skill skill (1:1) association
     */
    MODEL_STORE[DATABASE_MODEL.RESOURCE_SKILL].belongsTo(
        MODEL_STORE[DATABASE_MODEL.SKILL],
        { foreignKey: "skillId", as: "skill" }
    );
    //

    /*
     * resource-leaves associations (1:m)
     */
    MODEL_STORE[DATABASE_MODEL.LEAVE].belongsTo(
        MODEL_STORE[DATABASE_MODEL.RESOURCE],
        {
            foreignKey: "resourceId",
        }
    );
    MODEL_STORE[DATABASE_MODEL.RESOURCE].hasMany(
        MODEL_STORE[DATABASE_MODEL.LEAVE],
        {
            foreignKey: "resourceId",
            as: "leaves",
        }
    );
    /*
     * resource-employee_type (1:m) association
     */
    MODEL_STORE[DATABASE_MODEL.RESOURCE].belongsTo(
        MODEL_STORE[DATABASE_MODEL.EMPLOYEE_TYPE],
        { foreignKey: "employeeTypeId" }
    );
    MODEL_STORE[DATABASE_MODEL.EMPLOYEE_TYPE].hasMany(
        MODEL_STORE[DATABASE_MODEL.RESOURCE],
        { foreignKey: "employeeTypeId" }
    );

    /**
     * resource-skill association (m:n)
     */
    MODEL_STORE[DATABASE_MODEL.RESOURCE].belongsToMany(
        MODEL_STORE[DATABASE_MODEL.SKILL],
        {
            through: MODEL_STORE[DATABASE_MODEL.RESOURCE_SKILL],
            as: "skills",
            foreignKey: "resourceId",
        }
    );
    MODEL_STORE[DATABASE_MODEL.SKILL].belongsToMany(
        MODEL_STORE[DATABASE_MODEL.RESOURCE],
        {
            through: MODEL_STORE[DATABASE_MODEL.RESOURCE_SKILL],
            as: "resources",
            foreignKey: "skillId",
        }
    );
    /** audit-user (1:m) association */
    MODEL_STORE[DATABASE_MODEL.AUDIT].belongsTo(
        MODEL_STORE[DATABASE_MODEL.USER],
        { 
            foreignKey: "created_user",
            as: "createdUserData"
        }
    );
    MODEL_STORE[DATABASE_MODEL.USER].hasMany(
        MODEL_STORE[DATABASE_MODEL.AUDIT],
        { 
            foreignKey: "created_user",
            as: "createdUserData"
        }
    );
    MODEL_STORE[DATABASE_MODEL.AUDIT].belongsTo(
        MODEL_STORE[DATABASE_MODEL.USER],
        { 
            foreignKey: "updated_user",
            as: "updatedUserData"
        }
    );
    MODEL_STORE[DATABASE_MODEL.USER].hasMany(
        MODEL_STORE[DATABASE_MODEL.AUDIT],
        { 
            foreignKey: "updated_user",
            as: "updatedUserData"
        }
    );
    return MODEL_STORE;
};

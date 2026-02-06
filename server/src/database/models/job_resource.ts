import { DataTypes, ModelAttributes } from "sequelize";

import { DATABASE_MODEL } from "../constants";
import Job from "./job";
import Resource from "./resource";

const TABLE_NAME = DATABASE_MODEL.JOB_RESOURCE;

const TABLE_SCHEMA: ModelAttributes = {
    id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
    },
    jobId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: Job.TABLE_NAME,
            key: "id",
        },
    },
    resourceId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: Resource.TABLE_NAME,
            key: "id",
        },
    },
    assignDate: {
        type: DataTypes.INTEGER,
    },
    unassignDate: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    isAssigned: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
    },
    createdAt: {
        type: DataTypes.INTEGER,
    },
    updatedAt: {
        type: DataTypes.INTEGER,
    },
    deletedAt: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    createdBy: {
        type: DataTypes.UUID,
    },
    updatedBy: {
        type: DataTypes.UUID,
    },
    deletedBy: {
        type: DataTypes.UUID,
        allowNull: true,
    },
};

export default {
    TABLE_NAME,
    TABLE_SCHEMA,
};

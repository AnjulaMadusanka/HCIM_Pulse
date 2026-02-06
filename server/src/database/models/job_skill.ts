import { DataTypes, ModelAttributes } from "sequelize";

import { DATABASE_MODEL } from "../constants";
import Job from "./job";
import Skill from "./skill";

const TABLE_NAME = DATABASE_MODEL.JOB_SKILL;

const TABLE_SCHEMA: ModelAttributes = {
    id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
    },
    jobId: {
        type: DataTypes.STRING,
        allowNull: false,
        references: {
            model: Job.TABLE_NAME,
            key: "id",
        },
    },
    skillId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: Skill.TABLE_NAME,
            key: "id",
        },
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

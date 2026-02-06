import { DataTypes, ModelAttributes } from "sequelize";
import { DATABASE_MODEL } from "../constants";
import Client from "./client";
import User from "./user";
import Status from "./status";

const TABLE_NAME = DATABASE_MODEL.JOB;

const TABLE_SCHEMA: ModelAttributes = {
    id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
    },
    clientId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: Client.TABLE_NAME,
            key: "id",
        },
    },
    accountManagerId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: User.TABLE_NAME,
            key: "id",
        },
    },
    rate: {
        type: DataTypes.DECIMAL(14, 2),
        allowNull: false,
        defaultValue: 0.0,
    },
    startDate: {
        type: DataTypes.INTEGER,
    },
    endDate: {
        type: DataTypes.INTEGER,
    },
    interviewDate: {
        type: DataTypes.INTEGER,
    },
    returnPercentage: {
        type: DataTypes.DECIMAL(14, 2),
        defaultValue: 100.0,
    },
    statusId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: Status.TABLE_NAME,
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
    expectedEndDate: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    clientContact: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    comments: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    grossProfit: {
        type: DataTypes.DECIMAL(14, 2),
        allowNull: true,
    },
    jobLocation: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: null,
    },
    remoteWorking: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: null,
    },
    monthlyAllocation: {
        type: DataTypes.DECIMAL(4, 2),
        allowNull: false,
        defaultValue: 0.0,
    },
};

export default {
    TABLE_NAME,
    TABLE_SCHEMA,
};

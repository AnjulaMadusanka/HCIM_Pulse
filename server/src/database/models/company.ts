import { DataTypes, ModelAttributes } from "sequelize";
import { DATABASE_MODEL } from "../constants";

const TABLE_NAME = DATABASE_MODEL.COMPANY;

const TABLE_SCHEMA: ModelAttributes = {
    id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    countryCode: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    stateCode: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    isStateSelected: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
    },
    timezone: {
        type: DataTypes.STRING,
        allowNull: false,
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
    countryName: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    stateName: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    holidayType: {
        type: DataTypes.JSON,
        allowNull: true,
        defaultValue: null,
    },
    nonWorkingDay: {
        type: DataTypes.JSON,
        allowNull: true,
        defaultValue: null,
    },
};

export default {
    TABLE_NAME,
    TABLE_SCHEMA,
};

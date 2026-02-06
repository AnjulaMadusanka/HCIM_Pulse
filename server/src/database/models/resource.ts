import { DataTypes, ModelAttributes } from "sequelize";

import { DATABASE_MODEL } from "../constants";
import Level from "../models/level";
import Division from "../models/division";
import EmployeeType from "../models/employee_type";

const TABLE_NAME = DATABASE_MODEL.RESOURCE;

const TABLE_SCHEMA: ModelAttributes = {
    id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
    },
    employee_code: {
        type: DataTypes.STRING,
        primaryKey: true,
        allowNull: false,
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    divisionId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: Division.TABLE_NAME,
            key: "id",
        },
    },
    levelId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: Level.TABLE_NAME,
            key: "id",
        },
    },
    location: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    address: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    email: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    phoneNo: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    costPerDay: {
        type: DataTypes.DECIMAL(14, 2),
        allowNull: false,
        defaultValue: 0.0,
    },
    isNewResource: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
    },
    recruitementDate: {
        type: DataTypes.INTEGER,
    },
    employeeTypeId: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
            model: EmployeeType.TABLE_NAME,
            key: "id",
        },
    },
    shore: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    contractStartDate: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    contractEndDate: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    staffCare: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    contractType: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    salary: {
        type: DataTypes.DECIMAL(14, 2),
        allowNull: true,
    },
    isResigned: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
    },
    statusChangedDate: {
        type: DataTypes.INTEGER,
        allowNull: true,
        defaultValue: null,
    },
    comments: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: null,
    },
    isReRecruit: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        allowNull: false,
    },
    statusOption: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: null,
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

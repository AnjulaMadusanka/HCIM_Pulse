import { DataTypes, ModelAttributes } from "sequelize";
import { DATABASE_MODEL } from "../constants";
import Resource from "./resource";

const TABLE_NAME = DATABASE_MODEL.LEAVE;

const TABLE_SCHEMA: ModelAttributes = {
    id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
    },
    resourceId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: Resource.TABLE_NAME,
            key: "id",
        },
    },
    startDate: {
        type: DataTypes.INTEGER,
    },
    endDate: {
        type: DataTypes.INTEGER,
    },
    description: {
        type: DataTypes.STRING,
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

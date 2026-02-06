import { DataTypes, ModelAttributes } from "sequelize";
import { DATABASE_MODEL } from "../constants";
import Division from "./division";

const TABLE_NAME = DATABASE_MODEL.TARGET;

const TABLE_SCHEMA: ModelAttributes = {
    id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
    },
    divisionId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: Division.TABLE_NAME,
            key: "id",
        },
    },
    date: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    value: {
        type: DataTypes.DOUBLE,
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
};

export default {
    TABLE_NAME,
    TABLE_SCHEMA,
};

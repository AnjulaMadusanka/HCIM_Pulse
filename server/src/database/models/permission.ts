import { DataTypes, ModelAttributes } from "sequelize";
import { DATABASE_MODEL } from "../constants";

const TABLE_NAME = DATABASE_MODEL.PERMISSION;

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
    description: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    isConfigurable: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
    },
    createdAt: {
        type: DataTypes.INTEGER,
    },
    updatedAt: {
        type: DataTypes.INTEGER,
    },
};

export default {
    TABLE_NAME,
    TABLE_SCHEMA,
};

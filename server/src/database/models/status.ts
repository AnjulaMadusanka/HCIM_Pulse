import { DataTypes, ModelAttributes } from "sequelize";
import { DATABASE_MODEL } from "../constants";

const TABLE_NAME = DATABASE_MODEL.STATUS;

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
    colorCode: {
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
        allowNull: true
    },
    createdBy: {
        type: DataTypes.UUID,
    },
    updatedBy: {
        type: DataTypes.UUID,
    },
    deletedBy: {
        type: DataTypes.UUID,
        allowNull: true
    },
};

export default {
    TABLE_NAME,
    TABLE_SCHEMA,
};

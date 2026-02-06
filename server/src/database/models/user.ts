import { DataTypes, ModelAttributes } from "sequelize";
import Role from "./role";

import { DATABASE_MODEL } from "../constants";

const TABLE_NAME = DATABASE_MODEL.USER;

const TABLE_SCHEMA: ModelAttributes = {
    id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
    },
    firstName: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    lastName: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
    },
    isActiveAccount: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
    },
    roleId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: Role.TABLE_NAME,
            key: "id",
        },
    },
    profilePicRef: {
        type: DataTypes.JSON,
        allowNull: true,
    },
    profilePicThumbnail: {
        type: DataTypes.BLOB,
        allowNull: true,
    },
    fialedLoginAttempts: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
    },
    accountLockUntil: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
    },
    passwordResetLinkExpireOn: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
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
    deletedBy: {
        type: DataTypes.UUID,
        allowNull: true,
    },
};

export default {
    TABLE_NAME,
    TABLE_SCHEMA,
};

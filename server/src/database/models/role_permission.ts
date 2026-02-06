import { DataTypes, ModelAttributes } from "sequelize";
import { DATABASE_MODEL } from "../constants";
import Role from "./role";
import Permission from "./permission";

const TABLE_NAME = DATABASE_MODEL.ROLE_PERMISSION;

const TABLE_SCHEMA: ModelAttributes = {
    id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
    },
    roleId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: Role.TABLE_NAME,
            key: "id",
        },
    },
    permissionId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: Permission.TABLE_NAME,
            key: "id",
        },
    },
    isAllowed: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
    },
};

export default {
    TABLE_NAME,
    TABLE_SCHEMA,
};

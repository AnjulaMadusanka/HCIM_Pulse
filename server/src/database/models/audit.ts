import { DataTypes, ModelAttributes  } from "sequelize";
import { DATABASE_MODEL } from "../constants";
import User from "./user";

const TABLE_NAME = DATABASE_MODEL.AUDIT;
const TABLE_SCHEMA: ModelAttributes = {
    id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4
    },
    model: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    recordId: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    action: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    previouseState: {
        type: DataTypes.JSON,
    },
    nextState: {
        type: DataTypes.JSON,
    },
    createdDate: {
        type: DataTypes.INTEGER
    },
    createdUser: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
            model: User.TABLE_NAME,
            key: "id"
        }
    },
    updatedDate: {
        type: DataTypes.INTEGER
    },
    updatedUser: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
            model: User.TABLE_NAME,
            key: "id"
        }
    },
    createdAt: {
        type: DataTypes.INTEGER
    },
    createdBy: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
            model: User.TABLE_NAME,
            key: "id"
        }
    }
};

export default {
    TABLE_NAME,
    TABLE_SCHEMA
}

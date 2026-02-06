import { QueryInterface, DataTypes } from "sequelize";
import User from "../models/user";

export async function up(query: QueryInterface): Promise<any> {
    try {
        return query
            .addColumn(User.TABLE_NAME, "deleted_at", {
                type: DataTypes.INTEGER,
                allowNull: true,
            })
            .then(() => {
                return query.addColumn(User.TABLE_NAME, "deleted_by", {
                    type: DataTypes.UUID,
                    allowNull: true,
                });
            })
            .then(() => {
                return query.addColumn(User.TABLE_NAME, "created_by", {
                    type: DataTypes.UUID,
                    allowNull: true,
                });
            })
            .then(() => {
                return query.addColumn(User.TABLE_NAME, "updated_by", {
                    type: DataTypes.UUID,
                    allowNull: true,
                });
            });
    } catch (e) {
        return Promise.reject(e);
    }
}

export async function down(query: QueryInterface): Promise<any> {
    try {
        return query
            .removeColumn(User.TABLE_NAME, "deleted_at")
            .then(() => {
                return query.removeColumn(User.TABLE_NAME, "deleted_by");
            })
            .then(() => {
                return query.removeColumn(User.TABLE_NAME, "created_by");
            })
            .then(() => {
                return query.removeColumn(User.TABLE_NAME, "updated_by");
            });
    } catch (e) {
        return Promise.reject(e);
    }
}

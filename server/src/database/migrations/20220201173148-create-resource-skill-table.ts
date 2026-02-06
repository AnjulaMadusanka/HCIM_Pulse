/* eslint-disable @typescript-eslint/camelcase */
import { QueryInterface, DataTypes } from "sequelize";
import Resource from "../models/resource";
import Skill from "../models/skill";
import Resource_skill from "../models/resource_skill";

export async function up(query: QueryInterface): Promise<any> {
    try {
        return query.createTable(Resource_skill.TABLE_NAME, {
            id: {
                type: DataTypes.UUID,
                primaryKey: true,
                defaultValue: DataTypes.UUIDV4,
            },
            resource_id: {
                type: DataTypes.UUID,
                allowNull: false,
                references: {
                    model: Resource.TABLE_NAME,
                    key: "id",
                },
            },
            skill_id: {
                type: DataTypes.UUID,
                allowNull: false,
                references: {
                    model: Skill.TABLE_NAME,
                    key: "id",
                },
            },
            created_at: {
                type: DataTypes.INTEGER,
            },
            updated_at: {
                type: DataTypes.INTEGER,
            },
            deleted_at: {
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            created_by: {
                type: DataTypes.UUID,
            },
            updated_by: {
                type: DataTypes.UUID,
            },
            deleted_by: {
                type: DataTypes.UUID,
                allowNull: true,
            },
        });
    } catch (e) {
        return Promise.reject(e);
    }
}

export async function down(query: QueryInterface): Promise<any> {
    try {
        return query.dropTable(Resource_skill.TABLE_NAME);
    } catch (e) {
        return Promise.reject(e);
    }
}

/* eslint-disable @typescript-eslint/camelcase */
import { QueryInterface, DataTypes } from "sequelize";
import Job from "../models/job";
import Skill from "../models/skill";
import JobSkill from "../models/job_skill";

export async function up(query: QueryInterface): Promise<any> {
    try {
        return query.createTable(JobSkill.TABLE_NAME, {
            id: {
                type: DataTypes.UUID,
                primaryKey: true,
                defaultValue: DataTypes.UUIDV4,
            },
            job_id: {
                type: DataTypes.UUID,
                allowNull: false,
                references: {
                    model: Job.TABLE_NAME,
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
        return query.dropTable(JobSkill.TABLE_NAME);
    } catch (e) {
        return Promise.reject(e);
    }
}

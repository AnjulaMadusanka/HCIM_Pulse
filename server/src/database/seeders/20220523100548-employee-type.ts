/* eslint-disable @typescript-eslint/camelcase */
import { QueryInterface } from "sequelize";
import EmployeeType from "../models/employee_type";
import { v4 as uuidv4 } from "uuid";

const seedData = [
    {
        id: uuidv4(),
        type: "Full-time",
        short_name: "FTE",
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: uuidv4(),
        type: "Part-time",
        short_name: "PTE",
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: uuidv4(),
        type: "Contractor",
        short_name: "CONT",
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: uuidv4(),
        type: "Australian Company Number",
        short_name: "ACN",
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
];

export async function up(query: QueryInterface): Promise<any> {
    try {
        return query.bulkInsert(EmployeeType.TABLE_NAME, seedData);
    } catch (e) {
        Promise.reject(e);
    }
}

export async function down(query: QueryInterface): Promise<any> {
    try {
        return query.bulkDelete(EmployeeType.TABLE_NAME, {}, {});
    } catch (e) {
        return Promise.reject(e);
    }
}
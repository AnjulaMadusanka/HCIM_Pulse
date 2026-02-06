/* eslint-disable @typescript-eslint/camelcase */

import { QueryInterface } from "sequelize";
import User from "../models/user";

const seedData = [
    {
        id: "a85664f8-883a-4d7e-9737-4c1d1ba1ac62",
        first_name: "Super",
        last_name: "Admin",
        email: "superadmin@hcimv2.com",
        password:
            "$2b$10$//1wLHX9cwPCc1K4LLDnD.LxVJka/9Yu7ekWgk5seXk8SGWKXyUdq",
        is_active: true,
        is_active_account: true,
        role_id: "47bf70bc-449c-44d9-9895-0695b851620a",
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: "42cd5ba8-bcae-4661-aa55-02242b17e8e9",
        first_name: "Admin",
        last_name: "Admin",
        email: "admin@hcimv2.com",
        password:
            "$2b$10$//1wLHX9cwPCc1K4LLDnD.LxVJka/9Yu7ekWgk5seXk8SGWKXyUdq",
        is_active: true,
        is_active_account: true,
        role_id: "2cf208bd-51f1-45eb-8c73-dab510659157",
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: "1d16ee74-c700-4d5a-868e-3739266851fc",
        first_name: "Manager",
        last_name: "Manager",
        email: "manager@hcimv2.com",
        password:
            "$2b$10$//1wLHX9cwPCc1K4LLDnD.LxVJka/9Yu7ekWgk5seXk8SGWKXyUdq",
        is_active: true,
        is_active_account: true,
        role_id: "6a4a16b4-7b64-4bd8-baab-fb39653629c6",
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
];

export async function up(query: QueryInterface): Promise<any> {
    try {
        return query.bulkInsert(User.TABLE_NAME, seedData);
    } catch (e) {
        Promise.reject(e);
    }
}

export async function down(query: QueryInterface): Promise<any> {
    try {
        return query.bulkDelete(User.TABLE_NAME, {}, {});
    } catch (e) {
        return Promise.reject(e);
    }
}

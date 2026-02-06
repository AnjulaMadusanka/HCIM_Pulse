/* eslint-disable @typescript-eslint/camelcase */
import { QueryInterface } from "sequelize";
import Permission from "../models/permission";

const seedData = [
    //client permissions
    {
        id: "710de3a9-820c-4454-8ffc-a1d291efd3aa",
        name: "READ_CLIENT",
        description: "user can read client",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: "30699804-c544-4ada-a9b0-48ecd6cfb378",
        name: "UPDATE_CLIENT",
        description: "user can update client",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: "a1607a59-6d6b-4fd0-8593-eca95277a493",
        name: "CREATE_CLIENT",
        description: "user can create client",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: "0fbbff4c-08fe-4d8c-a581-d5c8a1b747d2",
        name: "DELETE_CLIENT",
        description: "user can create client",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    //company configuration permissions
    {
        id: "7dd80431-af6f-4b7a-9f8f-ba319748667b",
        name: "READ_COMPANY_CONFIGURATIONS",
        description: "user can read compnay configurations",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: "8e37d1d1-7575-470d-bbaf-ed3eed9b67af",
        name: "UPDATE_COMPANY_CONFIGURATIONS",
        description: "user can update compnay configurations",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: "28970bb7-9376-4436-a01a-81695e4a306e",
        name: "CREATE_COMPANY_CONFIGURATIONS",
        description: "user can create compnay configurations",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: "b19f9352-b65f-4fa8-b877-0c263cd11a1a",
        name: "DELETE_COMPANY_CONFIGURATIONS",
        description: "user can create compnay configurations",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    //division permissions
    {
        id: "8ddfbcde-fef2-4d68-a50e-395f8b027c51",
        name: "READ_DIVISION",
        description: "user can read divisions",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: "6e2a67d9-a633-437f-bf94-a5c6ff6a7bc8",
        name: "UPDATE_DIVISION",
        description: "user can update divisions",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: "4a15ea47-c0f4-4585-b296-625d459b7dd5",
        name: "CREATE_DIVISION",
        description: "user can create divisions",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: "6c67a3e7-a768-496d-9086-fec0e9a067ce",
        name: "DELETE_DIVISION",
        description: "user can create divisions",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    //holiday permissions
    {
        id: "5fd2cb0a-8897-4e95-a8d3-cb82b286b50c",
        name: "READ_HOLIDAY",
        description: "user can read holidays",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: "a49637ff-b1a6-443b-8f99-59520c45e6b1",
        name: "UPDATE_HOLIDAY",
        description: "user can update holidays",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: "a1aef507-97d8-4d7b-b163-f4ad15cefe9c",
        name: "CREATE_HOLIDAY",
        description: "user can create holidays",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: "80c20ade-9c54-423c-904d-f1e0fe5d91a9",
        name: "DELETE_HOLIDAY",
        description: "user can create holidays",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    //job permissions
    {
        id: "b138cff2-7211-4db0-a85e-96eae6e61bf4",
        name: "READ_JOB",
        description: "user can read jobs",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: "dd6565cf-195b-4035-994a-0ed135230e4c",
        name: "UPDATE_JOB",
        description: "user can update jobs",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: "79c157a4-d7d5-4b68-b421-e10db93d0278",
        name: "CREATE_JOB",
        description: "user can create jobs",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: "9db4cecf-9c4f-49ed-982c-b41471045c54",
        name: "DELETE_JOB",
        description: "user can create jobs",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    //level permissions
    {
        id: "ba7f5963-4514-4f5c-a3c3-badc91c91d0b",
        name: "READ_LEVEL",
        description: "user can read levels",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: "855c21c0-2d3f-4a49-aa76-7e3c603115ff",
        name: "UPDATE_LEVEL",
        description: "user can update levels",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: "6d2e338a-61f1-4eab-8fe6-4210476d2406",
        name: "CREATE_LEVEL",
        description: "user can create levels",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: "2579532c-4ae1-4c77-b6c5-ca2728d3287f",
        name: "DELETE_LEVEL",
        description: "user can create levels",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    //leave permissions
    {
        id: "e9bfeca0-cd77-4a77-b42b-4de8a7cced5d",
        name: "READ_LEAVE",
        description: "user can read leaves",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: "f36f6473-e0da-42b4-b43f-73ce6868ff28",
        name: "UPDATE_LEAVE",
        description: "user can update leaves",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: "bb3cf7a6-8b1c-4267-9ed6-18f6d6ab8e4b",
        name: "CREATE_LEAVE",
        description: "user can create leaves",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: "18457da5-559b-41b5-a802-8ee689d83f8d",
        name: "DELETE_LEAVE",
        description: "user can create leaves",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    //skill permissions
    {
        id: "d5bad97d-35ad-4e67-8427-98d556d502f2",
        name: "READ_SKILL",
        description: "user can read skills",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: "3899eb68-1b8b-44d8-bb1b-9699adb0b0eb",
        name: "UPDATE_SKILL",
        description: "user can update skills",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: "3106eb94-298e-46a9-8ce9-e837a2b16a90",
        name: "CREATE_SKILL",
        description: "user can create skills",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: "b8d634ac-0d9a-43e9-8f70-d94e21d61545",
        name: "DELETE_SKILL",
        description: "user can create skills",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    //status permissions
    {
        id: "bc7c9f6e-d6f1-4e66-b438-8fa0a844ef70",
        name: "READ_STATUS",
        description: "user can read status",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: "e1c22ba1-6499-474d-99d2-dfc7a174627e",
        name: "UPDATE_STATUS",
        description: "user can update status",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: "570bfb59-30f2-485a-bd55-40cdf20783ec",
        name: "CREATE_STATUS",
        description: "user can create status",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: "55a12a1b-da24-4cdb-9d46-7cea02d919dd",
        name: "DELETE_STATUS",
        description: "user can create status",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    //target permissions
    {
        id: "c3963174-c668-4c19-a34b-81ebe1da112f",
        name: "READ_TARGET",
        description: "user can read targets",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: "eb15cdbb-ec33-424d-b833-f643aef62b94",
        name: "UPDATE_TARGET",
        description: "user can update targets",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: "1c2e0718-8544-40a1-ab92-28c5453bd7f5",
        name: "CREATE_TARGET",
        description: "user can create targets",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: "13f3834d-cd30-4db3-b2ef-bbd42ef4d167",
        name: "DELETE_TARGET",
        description: "user can create targets",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
      //resource permissions
      {
        id: "beaad3b5-f945-4e4e-969b-d80ae0afafcc",
        name: "READ_RESOURCE",
        description: "user can read resources",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: "e72700b1-c08a-4ba2-9566-d3c81d2cf1b8",
        name: "UPDATE_RESOURCE",
        description: "user can update resources",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: "4058b56b-a6f9-49ef-9d8f-f5b5222270a3",
        name: "CREATE_RESOURCE",
        description: "user can create resources",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    {
        id: "44757603-0231-4156-bff1-8aef4b573868",
        name: "DELETE_RESOURCE",
        description: "user can create resources",
        is_configurable: true,
        created_at: Date.now() / 1000,
        updated_at: Date.now() / 1000,
    },
    //
];

export async function up(query: QueryInterface): Promise<any> {
    try {
        return query.bulkInsert(Permission.TABLE_NAME, seedData);
    } catch (e) {
        Promise.reject(e);
    }
}

export async function down(query: QueryInterface): Promise<any> {
    try {
        return query.bulkDelete(Permission.TABLE_NAME, {}, {});
    } catch (e) {
        return Promise.reject(e);
    }
}

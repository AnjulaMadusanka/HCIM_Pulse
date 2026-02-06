import "dotenv/config";
import { DatabaseConfiguration } from "../config.constraint";

import accessEnv from "../accessEnv";

interface Configs extends DatabaseConfiguration {
    seederStorage: string;
    seederStorageTableName: string;
}

export const configs: Array<Configs> = [
    {
        database: accessEnv("DB_NAME"),
        host: accessEnv("DB_HOST"),
        port: accessEnv("DB_PORT"),
        username: accessEnv("DB_USERNAME"),
        password: accessEnv("DB_PASSWORD"),
        dialect: "mariadb",
        dialectOptions: {
            timezone: "Etc/GMT0",
        },
        pool: {
            max: 50,
            min: 0,
            idle: 10000,
            acquire: 100000,
        },
        seederStorage: "sequelize",
        seederStorageTableName: "SequelizeSeedLog",
    },
];
// export const test = {
//     database: accessEnv("TEST_DB_NAME"),
//     host: accessEnv("TEST_DB_HOST"),
//     username: accessEnv("TEST_DB_USERNAME"),
//     password: accessEnv("TEST_DB_PASSWORD"),
//     dialect: "mariadb",
//     dialectOptions: {
//         timezone: "Etc/GMT0",
//     },
//     pool: {
//         max: 50,
//         min: 0,
//         idle: 10000,
//         acquire: 100000,
//     },
//     seederStorage: "sequelize",
//     seederStorageTableName: "sequelize_seed_log",
// } as DatabaseConfiguration;

// export const production = {
//     database: accessEnv("DB_NAME"),
//     host: accessEnv("DB_HOST"),
//     username: accessEnv("DB_USERNAME"),
//     password: accessEnv("DB_PASSWORD"),
//     dialect: "mariadb",
//     dialectOptions: {
//         timezone: "Etc/GMT0",
//     },
//     pool: {
//         max: 50,
//         min: 0,
//         idle: 10000,
//         acquire: 100000,
//     },
//     seederStorage: "sequelize",
//     seederStorageTableName: "sequelize_seed_log",
// } as DatabaseConfiguration;

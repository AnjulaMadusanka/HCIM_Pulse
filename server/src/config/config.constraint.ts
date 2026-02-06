import { Options } from "sequelize";

/**
 * this file is here to get a typed environment
 * */
export type EnvironmentType = "development" | "production" | "test";

// make it independent from Options interface in application
export interface DatabaseConfiguration extends Options {}

export type ConfigApp = {
    [key in EnvironmentType]: DatabaseConfiguration;
};

import DATABASE_MODEL_DEFINITIONS from "../models";
import { getSequelize } from "database/datasource";
import TABLE_CONFIG from "config/model.config";
import { DATABASE_MODEL, DBModelNames } from "../constants";
import { initializeAssociations } from "./associations";
import { KeyValueObject, DBModelStatic } from "common";

let sequelizeConections: any;
// const MODEL_STORE: KeyValueObject = {};
const TENANT_MODEL_STORE: KeyValueObject = {};

export const initializeDatabaseDaos = (): void => {
    sequelizeConections = getSequelize();

    for (const instanceName in sequelizeConections) {
        let MODEL_STORE: KeyValueObject = {};
        const registryEntires = Object.entries(DATABASE_MODEL_DEFINITIONS);
        for (const [entryName, metaDefinition] of registryEntires) {
            const { TABLE_NAME, TABLE_SCHEMA } = metaDefinition;

            const sequelize = sequelizeConections[instanceName];
            MODEL_STORE[entryName] = sequelize.define(
                TABLE_NAME,
                TABLE_SCHEMA,
                TABLE_CONFIG
            );
        }
        MODEL_STORE= initializeAssociations(MODEL_STORE);
        TENANT_MODEL_STORE[instanceName] = MODEL_STORE
    }
};



export const getDatabaseModel = (modelName: DBModelNames, tenantName: string = 'hcim'): DBModelStatic => {
    const entryName = DATABASE_MODEL[modelName];
    return TENANT_MODEL_STORE[tenantName][entryName];
};

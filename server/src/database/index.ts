import {
    CreateOptions,
    UpdateOptions,
    FindOptions,
    WhereOptions,
    BulkCreateOptions,
} from "sequelize/types";

import { getDatabaseModel } from "./store";
import { DB_MIXINS, DBModelNames, DEFAULT_PAGINATION_LIMIT } from "./constants";
import { getSequelize as sequelize } from "database/datasource";

import { logMessage } from "util/Logger";

import { DBModelStatic, KeyValueObject } from "common";

const makeDatabaseEntity = (
    dbModel: DBModelStatic,
    data: KeyValueObject
): KeyValueObject => {
    const entity: KeyValueObject = {};
    const isNewRecord = !(data && data.id);
    const { rawAttributes: schema } = dbModel;
    const currentTimestamp = Math.floor(Date.now() / 1000);
    const columnNames = Object.keys(schema);

    for (const columnName of columnNames) {
        switch (true) {
            case isNewRecord && columnName === DB_MIXINS.CREATED_AT:
                entity[columnName] = currentTimestamp;
                continue;
            // case isNewRecord && columnName === DB_MIXINS.CREATED_BY:
            //     entity[columnName] = "";
            //     continue;
            case columnName === DB_MIXINS.UPDATED_AT:
                entity[columnName] = currentTimestamp;
                continue;
            // case columnName === DB_MIXINS.UPDATED_BY:
            //     entity[columnName] = "";
            //     continue;
        }

        const { [columnName]: columnValue } = data;

        entity[columnName] = columnValue;
    }

    return entity;
};

export const create = async (
    dbModelName: DBModelNames,
    data: KeyValueObject,
    options: KeyValueObject = {}
): Promise<any> => {
    try {
        const dbModel = getDatabaseModel(dbModelName);
        const dbEntity = makeDatabaseEntity(dbModel, data);
        const createOptions: CreateOptions = { ...options };

        const result = await dbModel.create(dbEntity, createOptions);
        return result.get();
    } catch (error) {
        logMessage("error", error);
        throw error;
    }
};

export const bulkUpdate = async (
    dbModelName: DBModelNames,
    entityList: Array<KeyValueObject>,
    options: KeyValueObject = {}
): Promise<any> => {
    try {
        const dbModel = getDatabaseModel(dbModelName);
        const mappedEntites = entityList.map((element) =>
            makeDatabaseEntity(dbModel, element)
        );
        const createOptions: BulkCreateOptions = { ...options };
        const result = await dbModel.bulkCreate(mappedEntites, createOptions);
        return result;
    } catch (error) {
        logMessage("error", error);
        throw error;
    }
};

export const findOne = async (
    dbModelName: DBModelNames,
    where: WhereOptions,
    options: FindOptions = {}
): Promise<any> => {
    try {
        const queryOptions: FindOptions = {
            raw: true,
            nest: true,
            where,
            ...options,
        };

        const dbModel = getDatabaseModel(dbModelName);
        const entity = await dbModel.findOne(queryOptions);

        if (!entity) {
            return false;
        }
        return entity;
    } catch (error) {
        logMessage("error", error);
        throw error;
    }
};

export const findAll = async (
    dbModelName: DBModelNames,
    where: WhereOptions = {},
    options: KeyValueObject = {}
): Promise<any> => {
    try {
        const queryOptions: FindOptions = {
            raw: true,
            nest: true,
            ...options,
            where,
        };

        const dbModel = getDatabaseModel(dbModelName);
        const results = await dbModel.findAll(queryOptions);
        return results;
    } catch (error) {
        logMessage("error", error);
        throw error;
    }
};

export const update = async (
    dbModelName: DBModelNames,
    data: KeyValueObject,
    options: KeyValueObject = {},
    where: WhereOptions = {}
): Promise<any> => {
    try {
        const { id } = data;
        const dbModel = getDatabaseModel(dbModelName);
        const dbEntity = makeDatabaseEntity(dbModel, data);

        const whereClause =
            Object.keys(where).length === 0 && where.constructor === Object
                ? { id }
                : where;

        const updateOptions: UpdateOptions = {
            returning: true,
            where: whereClause,
            ...options,
        };
        await dbModel.update(dbEntity, updateOptions);
        const updatedEntities =
            Object.keys(where).length === 0 && where.constructor === Object
                ? findOne(dbModelName, whereClause)
                : findAll(dbModelName, whereClause);
        return updatedEntities;
    } catch (error) {
        logMessage("error", error);
        throw error;
    }
};

export const findAndCountAll = async (
    dbModelName: DBModelNames,
    where: WhereOptions = {},
    options: FindOptions = {}
): Promise<{ rows: Array<any>; count: number }> => {
    try {
        const queryOptions: FindOptions = {
            offset: 0,
            limit: DEFAULT_PAGINATION_LIMIT,
            ...options,
            where,
        };
        const dbModel = getDatabaseModel(dbModelName);
        const results = await dbModel.findAndCountAll(queryOptions);
        return results;
    } catch (error) {
        logMessage("error", error);
        throw error;
    }
};

export const getById = async (
    dbModelName: DBModelNames,
    id: string,
    options?: KeyValueObject
): Promise<any> => {
    try {
        const queryOptions: FindOptions = {
            raw: true,
            nest: true,
            ...options,
            where: {
                id,
            },
        };
        const dbModel = getDatabaseModel(dbModelName);
        const entity = await dbModel.findOne(queryOptions);

        if (!entity) {
            return false;
        }
        return entity;
    } catch (error) {
        logMessage("error", error);
        throw error;
    }
};

export const bulkCreate = async (
    dbModelName: DBModelNames,
    entityList: Array<KeyValueObject>,
    options: KeyValueObject = {}
): Promise<any> => {
    try {
        const dbModel = getDatabaseModel(dbModelName);
        const mappedEntites = entityList.map((element) =>
            makeDatabaseEntity(dbModel, element)
        );
        const createOptions: BulkCreateOptions = { ...options };
        const result = await dbModel.bulkCreate(mappedEntites, createOptions);
        return result;
    } catch (error) {
        logMessage("error", error);
        throw error;
    }
};

export const deleteById = async (
    dbModelName: DBModelNames,
    id: string,
    options: KeyValueObject = {}
): Promise<any> => {
    try {
        const queryOptions: FindOptions = {
            ...options,
            where: {
                id,
            },
        };
        const dbModel = getDatabaseModel(dbModelName);

        const entity = await dbModel.findOne(queryOptions);

        if (!entity) {
            throw new Error("Obeject could not be found");
        }

        const result = await entity.destroy();

        return result;
    } catch (error) {
        throw error;
    }
};

export const bulkDelete = async (
    dbModelName: DBModelNames,
    where: WhereOptions = {},
    options: KeyValueObject = {}
): Promise<any> => {
    try {
        const dbModel = getDatabaseModel(dbModelName);
        const result = await dbModel.destroy({ ...options, where });
        return result;
    } catch (error) {
        logMessage("error", error);
        throw error;
    }
};

export const rawQuery = async (
    sql: string | { query: string; values: unknown[] },
    options: KeyValueObject = {}
): Promise<any> => {
    try {
        const { model } = options;
        if (model) {
            options.model = getDatabaseModel(model);
        }

        const connections:any = sequelize()
        const result = await connections.hcim.query(sql, {
            ...options,
        });
        return result;
    } catch (error) {
        logMessage("error", error);
        throw error;
    }
};

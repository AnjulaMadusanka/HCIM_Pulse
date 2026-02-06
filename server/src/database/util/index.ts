import { snakeCase } from 'change-case';
import { ModelAttributes } from 'sequelize';

export const transformModelSchematoMigrationSchema = (
    modelSchema: ModelAttributes
) => {
    const newSchema: ModelAttributes = {};
    for (const colName in modelSchema) {
        const newColName = snakeCase(colName);
        newSchema[newColName] = modelSchema[colName];
    }
    return newSchema;
}
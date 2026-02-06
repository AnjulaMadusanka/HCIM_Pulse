import { DataTypes , QueryInterface } from "sequelize"
import Target from "../models/target";

export async function up(query: QueryInterface): Promise<any> {
    try {
        return Promise.all([
            query.changeColumn(Target.TABLE_NAME, "value", {
                type: DataTypes.DOUBLE,
                allowNull: false,
            })
        ])
    } catch (error) {
        return Promise.reject(error);
    }
}

export async function down(query:QueryInterface): Promise<any> {
    try {
        return Promise.all([
            query.changeColumn(Target.TABLE_NAME, "value", {
                type: DataTypes.INTEGER,
                allowNull: false,
            })
        ])
    } catch (error) {
        return Promise.reject(error);
    }    
}
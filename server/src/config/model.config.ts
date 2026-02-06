import { ModelOptions } from "sequelize";

const modelConfigs: ModelOptions = {
    timestamps: false,
    underscored: true,
    freezeTableName: true,
};

export default modelConfigs;

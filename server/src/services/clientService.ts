import { KeyValueObject } from "common";
import { ClientCreateDto, UpdateClientDto } from "modules/client/client.dto";
import { create, rawQuery, update } from "database";
import { QueryTypes } from "sequelize";
import moment from "moment";

class ClientService {
    /**
     * create client
     * @param data: ClientCreateDto
     */
    async createClient(data: ClientCreateDto) {
        try {
            const result: KeyValueObject = await create("CLIENT", {
                name: data.clientName,
            });

            return result;
        } catch (error) {
            console.log("ClientService ERROR: ", error);
            throw new Error("Error occured while creating a new client.");
        }
    }

    /**
     * get all clients and search clients by keyword (client name)
     * @param queryOptions: KeyValueObject
     */
    async getAllClients(queryOptions: KeyValueObject) {
        try {
            if (queryOptions?.type === "clientList") {
                const param: any = queryOptions?.params
                    ? JSON.parse(queryOptions?.params)
                    : null;

                const sort: any = queryOptions?.sort
                    ? JSON.parse(queryOptions?.sort)
                    : null;

                const currentPage = param?.current - 1;

                const limit = param?.pageSize;

                const offset =
                    param?.current !== 1 ? param?.pageSize * currentPage : 0;

                let ORDER_BY: any = "c.name ASC";

                if (sort?.clientName && sort?.clientName === "descend") {
                    ORDER_BY = "c.name DESC";
                }

                const clientSql = `SELECT 
                        c.id AS id, c.name AS clientName, c.created_at AS createdAt, c.updated_at AS updatedAt
                    FROM 
                        client c
                    WHERE
                        c.deleted_at IS NULL AND
                        LOWER(CONCAT(c.name))
                    LIKE
                        LOWER(REPLACE(:searchQuery, " ", "%"))
                    ORDER BY ${ORDER_BY}
                    LIMIT :limit OFFSET :offset;`;

                const clients = await rawQuery(clientSql, {
                    raw: true,
                    mapToModel: true,
                    nest: true,
                    model: "CLIENT",
                    type: QueryTypes.SELECT,
                    replacements: {
                        offset: offset || 0,
                        limit: limit || 10,
                        searchQuery: param?.searchKeyword
                            ? `%${param.searchKeyword
                                  ?.replace(/-|\s/g, " ")
                                  .toLocaleLowerCase()}%`
                            : `% %`,
                    },
                });

                const totalClientSql = `SELECT 
                        c.id AS id, c.name AS clientName, c.created_at AS createdAt, c.updated_at AS updatedAt
                    FROM 
                        client c
                    WHERE
                        c.deleted_at IS NULL AND
                        LOWER(CONCAT(c.name))
                    LIKE
                        LOWER(REPLACE(:searchQuery, " ", "%"))
                    ORDER BY ${ORDER_BY};`;
                
                    const totalClients = await rawQuery(totalClientSql, {
                        raw: true,
                        mapToModel: true,
                        nest: true,
                        model: "CLIENT",
                        type: QueryTypes.SELECT,
                        replacements: {
                            searchQuery: param?.searchKeyword
                                ? `%${param.searchKeyword
                                      ?.replace(/-|\s/g, " ")
                                      .toLocaleLowerCase()}%`
                                : `% %`,
                        },
                    });

                const result = {
                    result: clients,
                    total: totalClients?.length,
                }
                return result;
            } else {
                const sql = `SELECT 
                        id AS id, name AS clientName, created_at AS createdAt, updated_at AS updatedAt
                    FROM 
                        client
                    WHERE
                        client.deleted_at IS NULL 
                    ORDER BY
                        name ASC`;

                const result = await rawQuery(sql, {
                    raw: true,
                    mapToModel: true,
                    nest: true,
                    model: "CLIENT",
                    type: QueryTypes.SELECT,
                });
                return result;
            }
        } catch (error) {
            console.log("ClientService ERROR: ", error);
            throw new Error("Error occured while retrieving clients.");
        }
    }

    /**
     * delete client by id
     * @param id : string
     */
    async deleteClientById(id: string, loggedUser: any) {
        try {
            const result: KeyValueObject = await update("CLIENT", {
                id,
                deletedAt: moment().unix(),
                deletedBy: loggedUser.id,
            });
            return result;
        } catch (error) {
            console.log("ClientService ERROR: ", error);
            throw new Error("Error occured while deleting client.");
        }
    }

    /**
     * update client by id
     * @param data: UpdateClientDto
     */
    async updateClientById(data: UpdateClientDto) {
        try {
            const result: KeyValueObject = await update("CLIENT", {
                id: data.clientId,
                name: data.clientName,
            });

            return result;
        } catch (error) {
            console.log("ClientService ERROR: ", error);
            throw new Error("Error occured while deleting client.");
        }
    }
}

export default new ClientService();

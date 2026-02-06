import { Router } from "express";
import passport from "passport";
import { validate, clientValidation } from "validators";
import { ClientController } from "controllers";
const router = Router();
import { grantAccess } from "../../middleware/accessControl";

/** 
 * Client management routes
 */

/**
 * @route POST/api/clients
 * @description create client
 */
router.post(
    "/",
    passport.authenticate("jwt", { session: false }),
    grantAccess(["CREATE_CLIENT"]),
    clientValidation.clietnCreateRule(),
    validate,
    ClientController.createClient
);

/**
 * @route GET/api/clients
 * @description get all clients
 */
router.get(
    "/",
    passport.authenticate("jwt", {session: false}),
    grantAccess(["READ_CLIENT"]),
    ClientController.getAllClients
);

/**
 * @route DELETE/api/clients/:clientId
 * @description  delete client by id
 */
router.delete(
    "/:clientId",
    passport.authenticate("jwt", { session: false }),
    grantAccess(["DELETE_CLIENT"]),
    clientValidation.clientDeleteRule(),
    validate,
    ClientController.deleteClientById
);

/**
 * @route PUT/api/clients/:clientId
 * @description edit client by id
 */
router.put(
    "/:clientId",
    passport.authenticate("jwt", { session: false }),
    grantAccess(["UPDATE_CLIENT"]),
    clientValidation.clientUpdateRule(),
    validate,
    ClientController.updateClientById
);

export default router;
import { Request, Response } from "express";
import { response } from "helpers/apiResponse";
import fs from "fs";
import path from "path";
import FileType from "file-type";

export const updateSettings = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const data = req.body;
    await fs.writeFileSync(
        path.join(__dirname, "..", "..", "..", "/static/", "settings.json"),
        JSON.stringify(data)
    );
    return res.status(200).send(response(false, 200, "success", data));
};

export const uploadImage = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const file = req.file;
    const { type } = req.query;
    console.log(type, file.buffer);
    try {
        const checkFileType: any = await FileType.fromBuffer(file.buffer);

        if (type === "logo") {
            if (!checkFileType || !["png"].includes(checkFileType.ext)) {
                return res
                    .status(422)
                    .send(
                        response(true, 422, ` File format is not acceptable.`)
                    );
            }
            await fs.writeFile(
                path.join(__dirname, "..", "..", "..", "/static/", "logo.png"),
                file.buffer,
                (err: any) => {
                    return res
                        .status(400)
                        .send(response(true, 400, "Error Occoured", err));
                }
            );
            return res.status(200).send(response(false, 200, "success", {}));
        } else if (type === "logo-mini") {
            if (!checkFileType || !["png"].includes(checkFileType.ext)) {
                return res
                    .status(422)
                    .send(
                        response(true, 422, ` File format is not acceptable.`)
                    );
            }
            await fs.writeFile(
                path.join(
                    __dirname,
                    "..",
                    "..",
                    "..",
                    "/static/",
                    "logo-mini.png"
                ),
                file.buffer,
                (err: any) => {
                    return res
                        .status(400)
                        .send(response(true, 400, "Error Occoured", err));
                }
            );
            return res.status(200).send(response(false, 200, "success", {}));
        } else if (type === "favicon") {
            if (!checkFileType) {
                return res
                    .status(422)
                    .send(
                        response(true, 422, ` File format is not acceptable.`)
                    );
            }
            await fs.writeFile(
                path.join(
                    __dirname,
                    "..",
                    "..",
                    "..",
                    "/static/",
                    "favicon.ico"
                ),
                file.buffer,
                (err: any) => {
                    return res
                        .status(400)
                        .send(response(true, 400, "Error Occoured", err));
                }
            );
            return res.status(200).send(response(false, 200, "success", {}));
        } else if (type === "logo-side-bar") {
            if (!checkFileType || !["png"].includes(checkFileType.ext)) {
                return res
                    .status(422)
                    .send(
                        response(true, 422, ` File format is not acceptable.`)
                    );
            }
            await fs.writeFile(
                path.join(
                    __dirname,
                    "..",
                    "..",
                    "..",
                    "/static/",
                    "logo-side-bar.png"
                ),
                file.buffer,
                (err: any) => {
                    return res
                        .status(400)
                        .send(response(true, 400, "Error Occoured", err));
                }
            );
            return res.status(200).send(response(false, 200, "success", {}));
        } else {
            return res
                .status(422)
                .send(response(true, 422, ` File format is not acceptable.`));
        }
    } catch (error) {
        return res
            .status(400)
            .send(response(true, 500, "Error Occoured", error));
    }
};

export const uploadHTMLFile = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const file = req.file;
    const { type } = req.query;

    try {
        console.log("file", file);
        /* 
           TODO: file-type library not support for html file type need to find alternative solution to check file typefrom buffer
           const checkFileType: any = await FileType.fromBuffer(file.buffer);
           */

        if (file.mimetype !== "text/html") {
            return res.status(400).send(
                response(true, 400, "File format is not acceptable", {
                    error: "File format is not acceptable.",
                })
            );
        }

        if (type === "privacyPolicy") {
            await fs.writeFile(
                path.join(
                    __dirname,
                    "..",
                    "..",
                    "..",
                    "/static/",
                    "privacy.html"
                ),
                file.buffer,
                (err: any) => {
                    // return res
                    //     .status(400)
                    //     .send(response(true, 400, "Error Occoured", err));
                    console.log("err", err);
                }
            );
            return res.status(200).send(response(false, 200, "success", {}));
        } else if (type === "termsOfService") {
            await fs.writeFile(
                path.join(
                    __dirname,
                    "..",
                    "..",
                    "..",
                    "/static/",
                    "termsofservice.html"
                ),
                file.buffer,
                (err: any) => {
                    console.log("err", err);
                    // return res
                    //     .status(400)
                    //     .send(response(true, 400, "Error Occoured", err));
                }
            );
            return res.status(200).send(response(false, 200, "success", {}));
        } else {
            return res
                .status(422)
                .send(response(true, 422, ` File format is not acceptable.`));
        }
    } catch (error) {
        return res
            .status(400)
            .send(
                response(
                    true,
                    500,
                    error.meesage ? error.meesage : "Error Occoured",
                    error
                )
            );
    }
};

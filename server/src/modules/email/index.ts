/**
 * name  - email module
 * description - write email template
 * created by - Anjula Madusanka
 */
import fs from 'fs';
import { 
    startCase,
    camelCase, 
    split
} from "lodash";
import { KeyValueObject } from 'common';
import MailService from "util/Mailer";
import { logMessage } from "util/Logger";

/**
 * create user report mail template
 * @param jobData object - data object for create mail
 * @param callback function - callback function
 */
export const sendUserReport = async (
    jobData: KeyValueObject,
    callback: Function
): Promise<void> => {
    try {
        const {
            email,
            templateType,
            timestamp,
            reportName,
            reportDirectory,
            contentType,
            fileName
        } = jobData;


        let splitReportName = split(reportName, "_");
        const datePart = splitReportName.pop() as string;
        let subject = startCase(camelCase(splitReportName.join("_")));
        const reportTitle = startCase(camelCase(reportName));
        const _fileName = startCase(camelCase(fileName))

        const Mail = new MailService();
        const response = await Mail.sendMail({
            to: email,
            subject: subject.concat(" ").concat(datePart),
            templated: true,
            templateType,
            content: { email, timestamp, reportName: reportTitle, _fileName },
            attachments: [
                {
                    fileName: reportName,
                    path: reportDirectory,
                    contentType,
                },
            ],
        });
        // Remove generated report
        await fs.stat(reportDirectory, (err, stats) => {
            console.log(stats);
            if (err) {
                return console.error(err);
            }
            fs.unlink(reportDirectory, (err) => {
                if (err) return console.log(err);
                console.log("report removed successfully");
            });
        });

        if (response.accepted) {
            callback();
        } else {
            callback(null, new Error("Mail Sending Failed"));
        }
    } catch (error) {
        console.log(error);
        logMessage("error", error.message);
        callback(error);
    }
};
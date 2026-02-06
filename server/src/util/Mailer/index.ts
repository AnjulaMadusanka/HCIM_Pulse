/**
 * MailService
 *
 * Usage
 *
 * import MailService from "util/mailer";
 *
 * const Mail = new MailService();
 *
 * // Synchronous email transfer
 * try {
 *    const info = await Mail.sendMail({
 *      to: "johndoe@gmail.com",
 *      subject: "Confirmation Mail",
 *      templated: yes,
 *      templateType: "WELCOME",
 *      content: { confirmationUrl: "http://xxxxx.com/xxxxxxx" }
 *    });
 *    // After Sending Email
 * } catch (e) {
 *    // Email Error
 * }
 */

import {
    Transporter,
    createTransport,
    SendMailOptions,
    SentMessageInfo,
} from "nodemailer";
import { compile } from "handlebars";
import fs from "fs";

import { KeyValueObject } from "common";

import accessEnv from "config/accessEnv";
import { MailTemplateTypes, MailTemplateFormats, TEMPLATES } from "./templates";

interface SendOptionsBasic {
    /**
     * Recipient email
     */
    to: string | Array<string>;
    /**
     * Sender email
     */
    from?: string;
    /**
     * Subject of the email
     */
    subject: string;
    /**
     * Optional Attachments
     */
    attachments?: Array<KeyValueObject>;
}

interface SendOptionsTemplated extends SendOptionsBasic {
    /**
     * Whether the email follows a pre-made template
     */
    templated: true;
    /**
     * Content to be fitted to the template
     */
    content: KeyValueObject;
    /**
     * Template type
     */
    templateType: MailTemplateTypes;
}

interface SendOptionsArbitary extends SendOptionsBasic {
    /**
     * Whether the email follows a pre-made template
     */
    templated: false;
    /**
     * Content to be fitted to the template
     */
    content: KeyValueObject;
    /**
     * Template type
     */
    templateType: never;
}

export type SendOptions = SendOptionsBasic &
    (SendOptionsTemplated | SendOptionsArbitary);

class MailService {
    public transporter: Transporter;

    constructor() {
        /**
         * By default nodemailer supports SMTP transport.
         * For additional transports refer https://nodemailer.com/transports/
         **/
        this.transporter = createTransport({
            host: accessEnv("MAIL_HOST"),
            port: +accessEnv("MAIL_PORT"),
            secure: false, // upgrade later with STARTTLS if required (Based on configurations provided)
            auth: {
                user: accessEnv("MAIL_USERNAME"),
                pass: accessEnv("MAIL_PASSWORD"),
            },
        });
    }

    private generateTemplateStrings(
        data: KeyValueObject,
        format: MailTemplateFormats,
        template?: MailTemplateTypes
    ): string {
        const content = fs.readFileSync(
            accessEnv("MAIL_TEMPLATE_BASE", "./templates/") +
                `${TEMPLATES[template ? template : "GENERAL"]}.${format}`,
            "utf8"
        );
        const inject = compile(content);
        return inject(data);
    }

    public sendMail(options: SendOptions): Promise<SentMessageInfo> {
        const {
            to,
            from = accessEnv("REPLY_MAIL_ADDRESS"),
            subject,
            attachments,
            templated,
            templateType,
            content,
        } = options;

        const websiteCommonContents = {
            websiteLogo: `${accessEnv("API_HOST")}/theme/static-img/logo`,
            clientHost: accessEnv("CLIENT_HOST") || "",
            websiteName: accessEnv("WEBSITE_NAME") || "",
        };

        const mailDataContent = { ...content, ...websiteCommonContents };

        let html, text;
        /**
         * Generate Templated HTML & Plain Text Strings
         */
        if (templated && templateType) {
            html = this.generateTemplateStrings(
                mailDataContent,
                "html",
                templateType
            );
            text = this.generateTemplateStrings(
                mailDataContent,
                "txt",
                templateType
            );
        } else {
            html = this.generateTemplateStrings(mailDataContent, "html");
            text = this.generateTemplateStrings(mailDataContent, "txt");
        }

        let message: SendMailOptions = {
            to,
            from,
            subject,
            text, // For clients with plaintext support only
            html, // HTML body
        };

        if (attachments && attachments.length) {
            message = { ...message, attachments };
        }

        return this.transporter.sendMail(message);
    }

    private generateTemplateStringsv2(
        data: KeyValueObject,
        emailBody: any,
        format: MailTemplateFormats
    ): string {
        if (format === "html") {
            const header = fs.readFileSync(
                `${accessEnv(
                    "MAIL_TEMPLATE_BASE",
                    "./templates/common/header.html"
                )}common/header.html`,
                "utf8"
            );
            const footer = fs.readFileSync(
                `${accessEnv(
                    "MAIL_TEMPLATE_BASE",
                    "./templates/common/header.html"
                )}common/footer.html`,
                "utf8"
            );

            const template = `${header} ${emailBody} ${footer}`;
            const inject = compile(template);
            return inject(data);
        } else {
            return "";
        }
    }

    public sendWorkflowMail(options: any): Promise<SentMessageInfo> {
        const {
            to,
            cc,
            from = accessEnv("REPLY_MAIL_ADDRESS"),
            subject,
            attachments,
            content,
            body,
        } = options;

        const websiteCommonContents = {
            websiteLogo: `${accessEnv("API_HOST")}/theme/static-img/logo`,
            clientHost: accessEnv("CLIENT_HOST") || "",
            websiteName: accessEnv("WEBSITE_NAME") || "",
        };

        const mailDataContent = { ...content, ...websiteCommonContents };

        const html = this.generateTemplateStringsv2(
            mailDataContent,
            body,
            "html"
        );

        let message: SendMailOptions = {
            to,
            cc,
            from,
            subject,
            text: "",
            html, // HTML body
        };

        if (attachments && attachments.length) {
            message = { ...message, attachments };
        }

        return this.transporter.sendMail(message);
    }
}

export default MailService;

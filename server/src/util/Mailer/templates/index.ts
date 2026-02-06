/**
 * Email Template types
 */
export type MailTemplateTypes =
    | "WELCOME"
    | "GENERAL"
    | "PASSWORD_RESET"
    | "CONTACT_FORM"
    | "USER_CREATE_TEMPLATE"
    | "REPORT_EXPORT"
    | "PASSWORD_CHANGE"

/**
 * Email Template Formats
 */
export type MailTemplateFormats = "html" | "txt";

type TemplateFileStrings = {
    [key in MailTemplateTypes]: string;
};

/**
 * Mapped file names
 */
export const TEMPLATES: TemplateFileStrings = {
    WELCOME: "welcome",
    GENERAL: "general",
    PASSWORD_RESET: "password-reset",
    CONTACT_FORM: "contact-form",
    USER_CREATE_TEMPLATE: "user-create-template",
    REPORT_EXPORT: "report-export",
    PASSWORD_CHANGE: "password-change"
};

/*
 *Logo Links
 */
// https://hcimv2.s3.us-east-2.amazonaws.com/static-img/logo1.png
// https://hcimv2.s3.us-east-2.amazonaws.com/static-img/logo2.png
// https://hcimv2.s3.us-east-2.amazonaws.com/static-img/facebook.png
// https://hcimv2.s3.us-east-2.amazonaws.com/static-img/linkedin.png
// https://hcimv2.s3.us-east-2.amazonaws.com/static-img/instagram.png

/* eslint-disable @typescript-eslint/camelcase */

/*
 * TODO: Fix Types
 */

import Stripe from "stripe";

import { KeyValueObject } from "common";
import accessEnv from "config/accessEnv";
import { lowerCase } from "lodash";

export interface Response {
    error: boolean;
    message?: null | string;
    data?: null | object;
}

interface CustomerOptions {
    email: string;
    name: string;
    contactId: string;
    accountNumber: string;
}

class SubscriptionHandler {
    public stripe: Stripe;
    constructor() {
        this.stripe = new Stripe(accessEnv("STRIPE_SECRET_KEY"), {
            apiVersion: "2020-03-02",
        });
    }

    public constructEvent = async (
        body: string | Buffer,
        signature: string | Buffer | Array<string>
    ): Promise<Stripe.Event> => {
        try {
            const event = await this.stripe.webhooks.constructEvent(
                body,
                signature,
                accessEnv("STRIPE_WEBHOOK_SECRET")
            );
            return event;
        } catch (error) {
            return error;
        }
    };

    public createCustomer = async (
        data: CustomerOptions
    ): Promise<KeyValueObject> => {
        try {
            const { email, name, contactId, accountNumber } = data;
            const result = await this.stripe.customers.create({
                email,
                name,
                metadata: {
                    xero_contact_id: contactId,
                    xero_account_number: accountNumber,
                },
            });
            return result;
        } catch (error) {
            return error;
        }
    };

    public updateCustomer = async (
        id: string,
        data: CustomerOptions
    ): Promise<KeyValueObject> => {
        try {
            const { email, name, contactId, accountNumber } = data;
            const current = await this.stripe.customers.retrieve(id);
            if (!current) {
                throw new Error("Invalid Customer Id");
            }
            const result = await this.stripe.customers.update(id, {
                email,
                name,
                metadata: {
                    xero_contact_id: contactId,
                    xero_account_number: accountNumber,
                },
            });
            return result;
        } catch (error) {
            return error;
        }
    };

    public createCheckoutSession = async (data: any): Promise<Response> => {
        try {
            const {
                stripeCustomerId,
                contactId,
                userId,
                currency,
                amount,
                xeroInvoiceId,
                xeroInvoiceNumber,
            } = data;
            const unitAmount = parseFloat(amount) * 100;

            const clientHost = accessEnv("CLIENT_HOST");

            const result = await this.stripe.checkout.sessions.create({
                payment_method_types: ["card"],
                client_reference_id: userId,
                line_items: [
                    {
                        price_data: {
                            currency: currency ? lowerCase(currency) : "usd",
                            product_data: {
                                name: `Xero Invoice Number- ${xeroInvoiceNumber}`,
                                description: "xero payment",
                            },
                            unit_amount: unitAmount,
                        },
                        quantity: 1,
                    },
                ],
                customer: stripeCustomerId,
                metadata: {
                    user_id: userId,
                    xero_invoice_id: xeroInvoiceId,
                    xero_contact_id: contactId,
                },
                mode: "payment",
                // ?session_id={CHECKOUT_SESSION_ID} means the redirect will have the session ID set as a query param
                success_url: `${clientHost}/#/payment-success?session_id={CHECKOUT_SESSION_ID}`,
                cancel_url: `${clientHost}/#/payment-faild`,
            });

            return {
                error: false,
                message: "success",
                data: result,
            };
        } catch (error) {
            const message =
                error.raw && error.raw.message
                    ? error.raw.message
                    : "Checkout session faild";
            return { error: true, message };
        }
    };

    public fetchCheckoutSession = async (
        sessionId: string
    ): Promise<Response> => {
        try {
            const result = await this.stripe.checkout.sessions.retrieve(
                sessionId
            );

            return {
                error: false,
                message: "success",
                data: result,
            };
        } catch (error) {
            const message =
                error.raw && error.raw.message
                    ? error.raw.message
                    : "Checkout session retrieve faild";
            return { error: true, message };
        }
    };
}

export default SubscriptionHandler;

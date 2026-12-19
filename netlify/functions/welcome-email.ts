import type { Config, Context } from '@netlify/functions';
import { getUser, verifyRequestOrigin } from '@netlify/identity';
import { eq } from 'drizzle-orm';
import nodemailer from 'nodemailer';
import { db } from '../../db/index.js';
import { welcomeEmails } from '../../db/schema.js';
import { welcomeMessage } from '../lib/welcome-message.js';

const sender = 'futurestradinginvestment.org@gmail.com';

export const config: Config = { path: '/api/welcome-email' };

export default async (request: Request, context: Context) => {
    if (request.method !== 'POST') return new Response(null, { status: 405, headers: { Allow: 'POST' } });
    try {
        verifyRequestOrigin(request);
    } catch {
        return new Response(null, { status: 403 });
    }

    const user = await getUser();
    if (!user?.id || !user.email || !user.confirmedAt) return new Response(null, { status: 401 });
    if (user.userMetadata?.welcomeEmail !== true) return new Response(null, { status: 204 });

    const password = process.env.WELCOME_GMAIL_APP_PASSWORD?.replace(/\s/g, '');
    if (!password) return new Response(null, { status: 503 });

    const url = new URL(request.url);
    const preview = context.deploy.context !== 'production';
    const plansUrl = new URL('/#plans', url.origin);
    const transport = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 465,
        secure: true,
        auth: { user: sender, pass: password },
        connectionTimeout: 5000,
        greetingTimeout: 5000,
        socketTimeout: 10000,
    });

    try {
        const [claim] = await db.insert(welcomeEmails).values({ identityId: user.id })
            .onConflictDoNothing().returning({ identityId: welcomeEmails.identityId });
        if (!claim) return new Response(null, { status: 204 });

        try {
            await transport.sendMail({
                from: { name: 'Futures Trading Investment', address: sender },
                to: { name: '', address: user.email },
                ...welcomeMessage(user.userMetadata.username, plansUrl, preview),
            });
        } catch (error) {
            const failure = error as { responseCode?: number; command?: string; code?: string };
            if ((failure.responseCode ?? 0) >= 400 || failure.command === 'CONN' || failure.code === 'EAUTH') {
                await db.delete(welcomeEmails).where(eq(welcomeEmails.identityId, user.id));
            }
            throw error;
        }

        return new Response(null, { status: 204 });
    } catch {
        console.error('Welcome email could not be sent.');
        return new Response(null, { status: 503 });
    }
};

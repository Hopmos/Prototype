const escapeHtml = (value: string) => value.replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character] ?? character));

export function welcomeMessage(username: unknown, plansUrl: URL, preview: boolean) {
    const name = (typeof username === 'string' && username.trim().slice(0, 80)) || 'there';
    const nextStep = 'When you’re ready, review the available funding options and any fees before deciding whether to make your first deposit.';
    const risk = 'Trading involves risk, including the loss of your deposit. Only trade with money you can afford to lose.';
    const previewNote = 'This is a preview email. Do not send funds or make deposits from the demo site.';

    return {
        subject: 'Welcome to Futures Trading Investment',
        text: [`Hi ${name},`, 'Your email is verified and your account is ready. Welcome to Futures Trading Investment!',
            nextStep, `Explore your options: ${plansUrl.href}`, risk, ...(preview ? [previewNote] : []),
            'The Futures Trading Investment team'].join('\n\n'),
        html: `<!doctype html><html lang="en"><body style="margin:0;background:#f1f5f9;padding:24px 12px;font:16px/1.6 Arial,sans-serif;color:#182637">
            <table role="presentation" width="100%" style="max-width:600px;margin:auto;border-spacing:0;background:#fff;border:1px solid #dbe3ec;border-radius:12px">
                <tr><td style="background:#10243b;color:#fff;padding:22px 28px;border-radius:12px 12px 0 0;font-size:14px;font-weight:bold">FUTURES TRADING INVESTMENT</td></tr>
                <tr><td style="padding:24px 28px">
                    <h1 style="margin:0 0 16px;font-size:26px;line-height:1.25">Welcome, ${escapeHtml(name)}!</h1>
                    <p>Your email is verified and your account is ready. We’re glad you’re here.</p>
                    ${preview ? `<p><strong>${previewNote}</strong></p>` : ''}
                    <p>${nextStep}</p>
                    <p><a href="${escapeHtml(plansUrl.href)}" style="display:inline-block;padding:10px 18px;background:#175748;color:#fff;border-radius:6px;text-decoration:none;font-weight:bold">Explore your options</a></p>
                    <p style="color:#455568;font-size:14px">${risk}</p>
                    <p style="margin-bottom:0">The Futures Trading Investment team</p>
                </td></tr>
            </table>
        </body></html>`,
    };
}

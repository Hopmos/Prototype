import { getUser } from '@netlify/identity';

export { handleAuthCallback, login, logout, signup, updateUser } from '@netlify/identity';

export async function getAccount() {
    const user = await getUser();
    if (!user || !user.emailVerified) return null;

    const metadata = user.userMetadata ?? {};
    return {
        id: user.id,
        email: user.email,
        firstName: metadata.firstName,
        lastName: metadata.lastName,
        username: metadata.username || user.email,
        phone: metadata.phone,
        gender: metadata.gender,
        country: metadata.country,
        profilePic: metadata.avatar_url,
    };
}

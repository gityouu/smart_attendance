export const getInitials = (name: string, email: string) => {
    const cleanName = name.trim();
    if (cleanName && cleanName !== "Pro Host") {
        const parts = cleanName.split(/\s+/);
        if (parts.length >= 2) {
            // @ts-ignore
            return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
        }
        return cleanName.slice(0, 2).toUpperCase();
    }
    return email ? email.slice(0, 2).toUpperCase() : "PH";
};

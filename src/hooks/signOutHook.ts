import { useState } from "react";
import { toast } from "sonner";
import { signOut } from "../lib/authClient";

export function useSignOutHook() {
    const [signingOut, setSigningOut] = useState(false);

    const handleSignOut = async () => {
        setSigningOut(true);
        try {
            await signOut({
                fetchOptions: {
                    onSuccess: () => {
                        localStorage.removeItem("formally_trusted_host_device");
                        toast.success("Signed Out", {
                            description: "Your host session has been ended.",
                        });
                        window.location.href = "/prologin";
                    },
                },
            });
        } catch (err: any) {
            toast.error("Sign Out Error", {
                description: err.message || "Could not sign out cleanly.",
            });
            setSigningOut(false);
        }
    };

    return {
        signingOut,
        handleSignOut,
    };
}

import React, { useState, useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSession } from "../lib/authClient";
import FirstTimePasswordModal from "../components/pro/login/firstTimePasswordModal";

export default function ProtectedRoute() {
    const { data: session, isPending, refetch } = useSession();
    const location = useLocation();
    const [mustChangePassword, setMustChangePassword] = useState(false);

    useEffect(() => {
        const user = session?.user as any;
        if (user?.must_change_password) {
            setMustChangePassword(true);
        } else {
            setMustChangePassword(false);
        }
    }, [session]);

    if (isPending) {
        return (
            <div className="h-screen w-screen flex flex-col items-center justify-center bg-surface dark:bg-neutral-950 text-neutral-900 dark:text-white">
                <div className="flex flex-col items-center gap-3">
                    <div className="w-8 h-8 border-3 border-blue-600/30 border-t-blue-600 rounded-full animate-spin" />
                    <span className="text-xs font-semibold tracking-wider text-neutral-500 uppercase">
            Verifying Host Session...
          </span>
                </div>
            </div>
        );
    }

    if (!session?.user) {
        return <Navigate to="/prologin" state={{ from: location }} replace />;
    }

    // Block dashboard access until permanent password is set
    if (mustChangePassword) {
        return (
            <div className="h-screen w-screen bg-surface dark:bg-neutral-950">
                <FirstTimePasswordModal
                    isOpen={true}
                    onSuccess={async () => {
                        setMustChangePassword(false);
                        await refetch({
                            query: {
                                disableCookieCache: true,
                            },
                        }); // Refresh session so must_change_password is false
                    }}
                />
            </div>
        );
    }

    return <Outlet />;
}

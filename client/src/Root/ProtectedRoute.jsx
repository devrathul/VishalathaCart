import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router";
import { getCurrentUser } from "../services/userServices";

export default function ProtectedRoute({ allowedRoles }) {
    const location = useLocation();
    const [session, setSession] = useState({
        loading: true,
        user: null,
        error: "",
    });

    useEffect(() => {
        let active = true;

        const checkSession = async () => {
            try {
                const response = await getCurrentUser();

                if (!active) return;

                if (!response?.data || typeof response.data.role !== "string") {
                    setSession({
                        loading: false,
                        user: null,
                        error: "The server returned an invalid session response.",
                    });
                    return;
                }

                setSession({
                    loading: false,
                    user: response.data,
                    error: "",
                });
            } catch (error) {
                if (!active) return;

                if (error.status === 401) {
                    setSession({ loading: false, user: null, error: "" });
                    return;
                }

                setSession({
                    loading: false,
                    user: null,
                    error: error.message || "Unable to verify your session.",
                });
            }
        };
        
        checkSession();

        return () => {
            active = false;
        };

    }, []);

    if (session.loading) {
        return <p role="status">Checking your session...</p>;
    }

    if (session.error) {
        return <p role="alert">{session.error}</p>;
    }

    if (!session.user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    if (allowedRoles && !allowedRoles.includes(session.user.role)) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}
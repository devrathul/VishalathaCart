import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router";
import { useDispatch } from "react-redux";
import { clearUser, setUser } from "../features/auth/authSlice";
import { getCurrentUser } from "../services/userServices";

export default function ProtectedRoute({ allowedRoles }) {
    const location = useLocation();
    const dispatch = useDispatch();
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

                dispatch(setUser(response.data));
                setSession({
                    loading: false,
                    user: response.data,
                    error: "",
                });
            } catch (error) {
                if (!active) return;

                if (error.status === 401) {
                    dispatch(clearUser());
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

    }, [dispatch]);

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
import { useEffect, useState } from "react";
import { Outlet } from "react-router";
import { useDispatch } from "react-redux";
import Header from '../components/common/Header'
import Footer from '../components/common/Footer'
import { clearUser, setUser } from "../features/auth/authSlice";
import { getCurrentUser } from "../services/userServices";

export default function Root() {
    const dispatch = useDispatch();
    const [sessionError, setSessionError] = useState("");
    const [sessionReady, setSessionReady] = useState(false);

    useEffect(() => {
        let active = true;

        getCurrentUser()
            .then(response => {
                if (active) dispatch(setUser(response.data));
            })
            .catch(error => {
                if (!active) return;

                if (error.status === 401) {
                    dispatch(clearUser());
                    return;
                }

                setSessionError(error.message || "Unable to verify your session.");
            })
            .finally(() => {
                if (active) setSessionReady(true);
            });
        return () => {
            active = false;
        };
    }, [dispatch]);

    if (!sessionReady) {
        return <p role="status">Checking your session...</p>;
    }

    return (
        <>
            {sessionError && <p role="alert">{sessionError}</p>}
            <Header />
            <main className='min-h-screen bg-[#eef8ff]'>
                <div className="max-w-[1650px] mx-auto px-8 py-5">
                    <Outlet />
                </div>
            </main>
            <Footer />
        </>
    );
}
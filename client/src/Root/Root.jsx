import { useEffect, useState } from "react";
import { Outlet } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import Header from '../components/common/Header'
import Footer from '../components/common/Footer'
import { clearUser, setUser } from "../features/auth/authSlice";
import { getCurrentUser, getWishlist } from "../services/userServices";
import {
    clearWishlist,
    setWishlist,
    setWishlistError,
    setWishlistLoading,
} from "../features/wishlist/wishlistSlice";

export default function Root() {
    const dispatch = useDispatch();
    const user = useSelector(state => state.auth.user);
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

    useEffect(() => {
        let active = true;

        if (!user) {
            dispatch(clearWishlist());
            return () => {
                active = false;
            };
        }

        dispatch(setWishlistLoading(true));
        dispatch(setWishlistError(''));

        getWishlist()
            .then(response => {
                if (active) dispatch(setWishlist(response.wishlist));
            })
            .catch(error => {
                if (active) {
                    dispatch(setWishlistError(error.message || "Unable to load your wishlist."));
                }
            })
            .finally(() => {
                if (active) dispatch(setWishlistLoading(false));
            });

        return () => {
            active = false;
        };
    }, [dispatch, user]);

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
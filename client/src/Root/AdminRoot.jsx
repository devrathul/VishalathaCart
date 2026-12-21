import {Outlet } from "react-router";
import AdminHeader from '../components/admin/AdminHeader'

export default function AdminRoot() {
    return (
        <>
            <div className="flex min-h-screen">
                <AdminHeader />
                <main className="w-full p-3 sm:p-5">
                    <Outlet />
                </main>
            </div>
        </>
    )
}
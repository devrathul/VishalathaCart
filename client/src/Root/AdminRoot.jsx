import {Outlet } from "react-router";
import AdminHeader from '../components/admin/AdminHeader'

export default function AdminRoot() {
    return (
        <>
            <div className="flex min-h-screen flex-col md:flex-row">
                <AdminHeader />
                <main className="min-w-0 flex-1 overflow-x-hidden p-3 sm:p-5 lg:p-6">
                    <Outlet />
                </main>
            </div>
        </>
    )
}
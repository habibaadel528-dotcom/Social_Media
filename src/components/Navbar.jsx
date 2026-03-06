import React, { useContext } from 'react'
import {
    Navbar as HerouiNavbar,
    NavbarBrand,
    NavbarContent,
    NavbarItem,
    DropdownItem,
    DropdownTrigger,
    Dropdown,
    DropdownMenu,
    Avatar
} from "@heroui/react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { AuthContext } from '../context/authcontext';

export default function Navbar() {
    const navigate = useNavigate()
    const location = useLocation()
    const { userData, clearUserData } = useContext(AuthContext)

    function logout() {
        clearUserData()
        navigate("/signin")
    }

    const avatarSrc = userData?.photo || `https://ui-avatars.com/api/?name=${userData?.name || 'User'}&background=1877F2&color=fff`;

    return (
        <HerouiNavbar maxWidth="full" className="h-[56px] fixed top-0 left-0 right-0 z-[100] bg-white/80 backdrop-blur-xl border-b border-fb-divider px-2 sm:px-4" classNames={{
            wrapper: "max-w-[1440px] mx-auto px-0 md:px-4"
        }}>
            <NavbarBrand className="gap-2 shrink-0">
                <Link to="/" className="flex items-center gap-2 group">
                    <h1 className="text-3xl font-extrabold text-fb-blue tracking-tight">
                        circle
                    </h1>
                </Link>
            </NavbarBrand>

            <NavbarContent className="hidden sm:flex self-stretch gap-1" justify="center">
                <NavbarItem className="h-full flex items-center">
                    <Link to="/" className={`px-10 h-full flex items-center border-b-4 transition-all ${location.pathname === '/' ? 'border-fb-blue text-fb-blue' : 'border-transparent text-fb-text-secondary hover:bg-fb-bg rounded-lg my-1'}`}>
                        <svg className="w-7 h-7" fill="currentColor" viewBox="0 0 24 24"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" /></svg>
                    </Link>
                </NavbarItem>
            </NavbarContent>

            <NavbarContent justify="end" className="gap-2 sm:gap-4">
                <Dropdown placement="bottom-end">
                    <DropdownTrigger>
                        <Avatar
                            isBordered
                            as="button"
                            className="transition-transform border-2 border-transparent hover:border-fb-blue cursor-pointer"
                            color="primary"
                            name={userData?.name}
                            size="sm"
                            src={avatarSrc}
                        />
                    </DropdownTrigger>
                    <DropdownMenu aria-label="Profile Actions" variant="flat">
                        <DropdownItem key="profile" className="h-14 gap-2" as={Link} to="/profile">
                            <p className="font-semibold text-xs text-fb-text-secondary">Signed in as</p>
                            <p className="font-semibold text-fb-blue truncate">{userData?.email || userData?.name}</p>
                        </DropdownItem>
                        <DropdownItem key="settings">My Settings</DropdownItem>
                        <DropdownItem key="help">Help & Support</DropdownItem>
                        <DropdownItem key="logout" color="danger" className="text-danger" onClick={logout}>
                            Log Out
                        </DropdownItem>
                    </DropdownMenu>
                </Dropdown>
            </NavbarContent>
        </HerouiNavbar>
    )
}

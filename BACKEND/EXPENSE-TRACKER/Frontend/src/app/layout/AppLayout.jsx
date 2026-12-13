import { useState } from "react";
import { Outlet } from "react-router-dom";
import NavbarOverlay from "../components/NavbarOverlay";
import Navbar from "../components/Navbar";

const AppLayout = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    return (
        <div className="app-layout">
            <Navbar
                onMenuClick={() => setIsMenuOpen(true)}
            />

            <NavbarOverlay
                isOpen={isMenuOpen}
                onClose={() => setIsMenuOpen(false)}
            />

            <main className="app-content">
                <Outlet />
            </main>
        </div>
    );
};

export default AppLayout;
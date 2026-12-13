
import { NavLink, useNavigate } from "react-router-dom";
import { X, ArrowUpRight, LogOut } from "lucide-react";
import { useEffect } from "react";
import "../../shared/styles/NavbarOverlay.scss"
import { useAuth } from "../../feature/Auth/hooks/useAuth";

const NavbarOverlay = ({ isOpen, onClose }) => {
    const {logoutHandler,isSubmitting} = useAuth()
    const navigate = useNavigate();
    const handleLogout = async ()=>{
        try{
            await logoutHandler();
            onClose();
            navigate("/login",{replace:true});

        }catch(error){
            console.error("Logout failed:", error);
        }
    }
    const navItems = [
        { name: "Dashboard", path: "/dashboard" },
        { name: "Expenses", path: "/expenses" },
        { name: "Analytics", path: "/analytics" },
        { name: "Profile", path: "/profile" },
        { name: "Settings", path: "/settings" },
    ];

    useEffect(() => {
        if (!isOpen) return;

        const handleEscape = (event) => {
            if (event.key === "Escape") {
                onClose();
            }
        };

        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("keydown", handleEscape);
        };
    }, [isOpen, onClose]);

    return (
        <div
            className={`navbar-backdrop ${isOpen ? "active" : ""}`}
            onClick={onClose}
            aria-hidden={!isOpen}
        >
            <div
                className={`navbar-overlay ${isOpen ? "active" : ""}`}
                onClick={(event) => event.stopPropagation()}
                aria-modal="true"
                role="dialog"
                aria-label="Navigation menu"
            >
                <div className="overlay-header">
                    <h2>Paisa.</h2>

                    <button onClick={onClose} aria-label="Close menu">
                        <X />
                    </button>
                </div>

                <nav className="overlay-navigation">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            onClick={onClose}
                            className="overlay-link"
                        >
                            <span>{item.name}</span>
                            <ArrowUpRight />
                        </NavLink>
                    ))}
                </nav>

                <button className="overlay-logout"
                onClick={handleLogout}
                disabled={isSubmitting}
                >
                    <LogOut />
                    
                    <span>{isSubmitting ? "Logging out..." : "Logout"}</span>
                </button>
            </div>
        </div>
    );
};

export default NavbarOverlay;

import "../../shared/styles/Navbar.scss"
const Navbar = ({ onMenuClick }) => {
    return (
        <header className="navbar">
            <div className="navbar-logo">
                <h2>PT®</h2>
            </div>

            <button
                className="navbar-menu-btn"
                onClick={onMenuClick}
                aria-label="Open navigation menu"
            >
                <span>MENU</span>
            </button>
        </header>
    );
};

export default Navbar;


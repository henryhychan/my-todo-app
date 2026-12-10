import styled from "styled-components";
import { HiXMark } from "react-icons/hi2";
import { useMediaQuery } from "react-responsive";
import Logo from "./Logo.jsx";
import MainNav from "./MainNav.jsx";
import MenuButton from "./MenuButton.jsx";
import { BREAKPOINT_DESKTOP, BREAKPOINT_MOBILE } from "../utils/constants.js";

// `$isOpen` is a "transient prop" (note the $ prefix): styled-components uses it
// for styling but does NOT pass it on to the DOM <aside> element.
const StyledSidebar = styled.aside`
    background-color: var(--color-grey-0);
    padding: 1.2rem 4.8rem;
    border-right: 1px solid var(--color-grey-100);
    grid-row: 1 / -1;
    display: flex;
    flex-direction: column;
    gap: 3.2rem;

    /* default desktop width */
    width: 280px;
    min-width: 220px;

    /* tablet */
    @media (max-width: 1024px) {
        width: 220px;
        padding: 1rem 2rem;
    }

    /* mobile — off-canvas drawer that slides in from the left */
    @media (max-width: ${BREAKPOINT_MOBILE}px) {
        position: fixed;
        top: 0;
        bottom: 0;
        left: 0;
        z-index: 900; /* above the backdrop (800), below modals (1000) */
        width: 28rem;
        max-width: 85vw;
        min-width: 0;
        padding: 0.8rem 1.6rem 2.4rem;
        gap: 1.6rem;
        overflow-y: auto;

        transform: translateX(${(props) => (props.$isOpen ? "0" : "-100%")});
        box-shadow: ${(props) => (props.$isOpen ? "var(--shadow-lg)" : "none")};
        transition: transform 0.3s ease;
    }
`;

function Sidebar({ isMobile = false, isOpen = false, onClose }) {
    const isDesktop = useMediaQuery({ minWidth: BREAKPOINT_DESKTOP });
    // Labels fit on desktop and in the mobile drawer; tablet keeps the narrow icon-only bar.
    const showLabels = isDesktop || isMobile;

    return (
        // `inert` stops keyboard/screen-reader users from reaching links in the hidden drawer
        <StyledSidebar id="app-sidebar" $isOpen={isOpen} inert={isMobile && !isOpen}>
            {isMobile && (
                <MenuButton aria-label="Close menu" onClick={onClose}>
                    <HiXMark />
                </MenuButton>
            )}
            {showLabels && <Logo />}
            <MainNav showLabels={showLabels} onNavigate={onClose} />
        </StyledSidebar>
    );
}

export default Sidebar;

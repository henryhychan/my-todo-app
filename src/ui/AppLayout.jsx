import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { useMediaQuery } from "react-responsive";
import Sidebar from "./Sidebar.jsx";
import Header from "./Header.jsx";
import styled from "styled-components";
import { BREAKPOINT_MOBILE } from "../utils/constants.js";

const StyledAppLayout = styled.div`
    display: grid;
    grid-template-columns: 280px 1fr;
    grid-template-rows: auto 1fr;
    height: 100vh;
    @media (max-width: 1024px) {
        grid-template-columns: 220px 1fr;
    }

    /* mobile — the sidebar becomes a drawer (position: fixed), so the
       content gets the full width: header on row 1, main on row 2 */
    @media (max-width: ${BREAKPOINT_MOBILE}px) {
        grid-template-columns: 1fr;
    }
`;

const Main = styled.main`
    background-color: var(--color-grey-50);
    padding: 4rem 4.8rem 6.4rem;
    overflow: scroll;

    @media (max-width: ${BREAKPOINT_MOBILE}px) {
        padding: 2.4rem 1.6rem 4.8rem;
    }
`;

const Container = styled.div`
    max-width: 120rem;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 3.2rem;
`;

// Dimmed layer behind the open drawer; tapping it closes the menu.
const Backdrop = styled.div`
    position: fixed;
    inset: 0;
    z-index: 800;
    background-color: rgba(0, 0, 0, 0.3);
`;

function AppLayout() {
    const isMobile = useMediaQuery({ maxWidth: BREAKPOINT_MOBILE });
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    // Derived value: the drawer only exists on mobile, so ignore isMenuOpen on bigger screens.
    const showMenu = isMobile && isMenuOpen;
    const closeMenu = () => setIsMenuOpen(false);

    // Let keyboard users close the drawer with Escape.
    // The listener is only attached while the menu is open, and removed in the cleanup.
    useEffect(() => {
        if (!showMenu) return;

        function handleKeyDown(e) {
            if (e.key === "Escape") setIsMenuOpen(false);
        }
        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [showMenu]);

    return (
        <StyledAppLayout>
            {isMobile && <Header isMenuOpen={showMenu} onMenuClick={() => setIsMenuOpen(true)} />}
            <Sidebar isMobile={isMobile} isOpen={showMenu} onClose={closeMenu} />
            {showMenu && <Backdrop onClick={closeMenu} />}
            <Main>
                <Container>
                    <Outlet />
                </Container>
            </Main>
        </StyledAppLayout>
    );
}

export default AppLayout;

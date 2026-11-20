import styled from "styled-components";
import { HiBars3 } from "react-icons/hi2";
import MenuButton from "./MenuButton.jsx";

// Top bar shown on mobile only. Holds the menu button that opens the sidebar drawer.
const StyledHeader = styled.header`
    display: flex;
    align-items: center;
    gap: 0.8rem;
    padding: 0.8rem 1.2rem;
    background-color: var(--color-grey-0);
    border-bottom: 1px solid var(--color-grey-100);
`;

const Title = styled.span`
    font-size: 1.8rem;
    font-weight: 600;
    color: var(--color-grey-700);
`;

function Header({ isMenuOpen, onMenuClick }) {
    return (
        <StyledHeader>
            <MenuButton
                aria-label="Open menu"
                aria-expanded={isMenuOpen}
                aria-controls="app-sidebar"
                onClick={onMenuClick}
            >
                <HiBars3 />
            </MenuButton>
            <Title>The To-Do App</Title>
        </StyledHeader>
    );
}

export default Header;

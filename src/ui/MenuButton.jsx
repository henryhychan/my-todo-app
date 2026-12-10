import styled from "styled-components";

// Icon-only button used to open/close the mobile navigation drawer.
// Sized to give a ~44px touch target, which is the recommended minimum on phones.
const MenuButton = styled.button`
    display: flex;
    align-items: center;
    justify-content: center;
    width: 4.4rem;
    height: 4.4rem;
    background: none;
    border: none;
    border-radius: var(--border-radius-sm);
    color: var(--color-grey-600);

    &:hover {
        background-color: var(--color-grey-100);
    }

    & svg {
        width: 2.8rem;
        height: 2.8rem;
    }
`;

export default MenuButton;

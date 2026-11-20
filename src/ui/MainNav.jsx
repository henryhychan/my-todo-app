import styled from "styled-components";
import {NavLink} from "react-router-dom";
import {
    HiArrowRightOnRectangle,
    HiOutlineCog6Tooth,
    HiOutlineHome,
    HiOutlineUsers
} from "react-icons/hi2";

import {GoChecklist} from "react-icons/go";
import {LuSquareCheckBig} from "react-icons/lu";
import {useUser} from "../features/authentication/useUser.js";
import {useLogOut} from "../features/authentication/useLogInOut.js";
import {useFetchTodoList} from "../features/todos/useCrudTodoList.js";

const NavList = styled.ul`
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
`;

const StyledNavLink = styled(NavLink)`
    &:link,
    &:visited {
        display: flex;
        align-items: center;
        gap: 1.2rem;

        color: var(--color-grey-600);
        font-size: 1.6rem;
        font-weight: 500;
        padding: 1.2rem 2.4rem;
        transition: all 0.3s;
    }

    /* This works because react-router places the active class on the active NavLink */

    &:hover,
    &:active,
    &.active:link,
    &.active:visited {
        color: var(--color-grey-800);
        background-color: var(--color-grey-50);
        border-radius: var(--border-radius-sm);
    }

    & svg {
        width: 2.4rem;
        height: 2.4rem;
        color: var(--color-grey-400);
        transition: all 0.3s;
    }

    &:hover svg,
    &:active svg,
    &.active:link svg,
    &.active:visited svg {
        color: var(--color-brand-600);
    }
`;

// Log Out is an action, not a page, so it is a <button> styled like the links.
// (A NavLink without `to` points at the current page, so it was always "active".)
const NavButton = styled.button`
    display: flex;
    align-items: center;
    gap: 1.2rem;
    width: 100%;
    background: none;
    border: none;
    border-radius: var(--border-radius-sm);

    color: var(--color-grey-600);
    font-size: 1.6rem;
    font-weight: 500;
    line-height: 1.5; /* override the global "button:has(svg) { line-height: 0 }" */
    padding: 1.2rem 2.4rem;
    transition: all 0.3s;

    &:hover {
        color: var(--color-grey-800);
        background-color: var(--color-grey-50);
    }

    & svg {
        width: 2.4rem;
        height: 2.4rem;
        color: var(--color-grey-400);
        transition: all 0.3s;
    }

    &:hover svg {
        color: var(--color-brand-600);
    }
`;

// showLabels: the parent (Sidebar) decides whether there is room for text labels.
// onNavigate: called when a link is clicked, so the mobile drawer can close itself.
function MainNav({ showLabels = true, onNavigate }) {
    const {isAuthenticated} = useUser();
    const {logout, isLoggingOut} = useLogOut();
    const {isLoading, todo_list} = useFetchTodoList();

    return (
        <nav>
            <NavList>
                <li><StyledNavLink to="/dashboard" onClick={onNavigate}>
                    <HiOutlineHome/>
                    {showLabels && <span>Home</span>}
                </StyledNavLink></li>
                <li><StyledNavLink to="/todo-list" onClick={onNavigate}>
                    <GoChecklist/>
                    {showLabels && <span>ToDo List</span>}
                </StyledNavLink>
                </li>
                {
                    isAuthenticated && todo_list && todo_list.length > 0 && showLabels && (
                        todo_list.map((list) =>
                            (<li key={list.list_id}>
                                <StyledNavLink to={`/todo-list/${list.list_id}`} onClick={onNavigate}>
                                    <LuSquareCheckBig/> <span>{list.name}</span>
                                </StyledNavLink>
                            </li>)
                        )
                    )
                }
                {/*<li><StyledNavLink to="/users">*/}
                {/*    <HiOutlineUsers/>*/}
                {/*    <span>Users</span>*/}
                {/*</StyledNavLink></li>*/}
                {/*<li><StyledNavLink to="/settings">*/}
                {/*    <HiOutlineCog6Tooth/><span>Settings</span>*/}
                {/*</StyledNavLink></li>*/}
                {
                    isAuthenticated && (
                        <li><NavButton onClick={() => logout()} disabled={isLoggingOut} aria-label="Log out">
                            <HiArrowRightOnRectangle/>
                            {showLabels && <span>Log Out</span>}
                        </NavButton>
                        </li>
                    )
                }
            </NavList>
        </nav>);
}

export default MainNav;
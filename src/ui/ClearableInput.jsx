import { useRef } from "react";
import styled from "styled-components";
import { HiXMark } from "react-icons/hi2";
import Input from "./Input.jsx";

const Wrapper = styled.div`
    position: relative;
    display: flex;
    align-items: center;

    & input {
        width: 100%;
        padding-right: 3.6rem; /* leave room so text never runs under the × button */
    }
`;

const ClearButton = styled.button`
    position: absolute;
    right: 0.6rem;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0.4rem;
    background: none;
    border: none;
    border-radius: var(--border-radius-sm);
    color: var(--color-grey-400);

    &:hover {
        color: var(--color-grey-700);
        background-color: var(--color-grey-100);
    }

    & svg {
        width: 1.8rem;
        height: 1.8rem;
    }
`;

// A text input with an "×" button that appears once there is text.
// It stays a *controlled* input: the parent owns `value` and decides what clearing means via `onClear`.
function ClearableInput({ value, onChange, onClear, ...props }) {
    const inputRef = useRef(null);

    function handleClear() {
        onClear();
        inputRef.current?.focus(); // keep the cursor in the box so the user can type again
    }

    return (
        <Wrapper>
            <Input ref={inputRef} value={value} onChange={onChange} {...props} />
            {value && (
                <ClearButton type="button" aria-label="Clear search" onClick={handleClear}>
                    <HiXMark />
                </ClearButton>
            )}
        </Wrapper>
    );
}

export default ClearableInput;

import styled, { css } from "styled-components";

// `type` defaults to "vertical". (React 19 ignores Row.defaultProps, so the
// default is written as a default parameter value instead.)
const Row = styled.div`
    display: flex;

    ${({ type = "vertical" }) => type === 'horizontal' &&
            css`
                justify-content: space-between;
                align-items: center;
    `};
    ${({ type = "vertical" }) => type === 'vertical' &&
            css`
                flex-direction: column;
                gap: 1.6rem;
                justify-content: space-between;
                align-items: center;
    `};
`;

export default Row;

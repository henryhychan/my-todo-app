import styled, { css } from "styled-components";


const Tag = styled.span`
  width: fit-content;
  text-transform: uppercase;
  font-size: 1.1rem;
  font-weight: 600;
  padding: 0.4rem 1.2rem;
  border-radius: 100px;

  /* Make these dynamic, based on the received prop ("tag1" if none is given;
     React 19 ignores Tag.defaultProps, so the default is set here) */
  background-color: var(--tag-bgcolor-${({ type = "tag1" }) => type});
  color: var(--tag-color-${({ type = "tag1" }) => type});

  @media(max-width:768px) {
    font-size: 0.8rem;
  }
`;


export default Tag;

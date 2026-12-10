import { createContext, useContext, useState, cloneElement, useEffect, useRef } from "react";
import { HiXMark } from "react-icons/hi2";
import styled from "styled-components";
import { createPortal } from "react-dom";
import { useOutsideClick } from "../hooks/useOutsideClick";

const StyledModal = styled.div`
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background-color: var(--color-grey-0);
  border-radius: var(--border-radius-lg);
  box-shadow: var(--shadow-lg);
  padding: 3.2rem 4rem;
  transition: all 0.5s;
  /* never grow beyond the screen; scroll inside the modal instead */
  max-width: calc(100vw - 3.2rem);
  max-height: calc(100vh - 3.2rem);
  overflow: auto;

  @media (max-width: 768px) {
    padding: 2.4rem 1.6rem;
  }
`;

const Overlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100vh;
  background-color: var(--backdrop-color);
  backdrop-filter: blur(4px);
  z-index: 1000;
  transition: all 0.5s;
`;

const Button = styled.button`
  background: none;
  border: none;
  padding: 0.4rem;
  border-radius: var(--border-radius-sm);
  transform: translateX(0.8rem);
  transition: all 0.2s;
  position: absolute;
  top: 1.2rem;
  right: 1.9rem;

  &:hover {
    background-color: var(--color-grey-100);
  }

  & svg {
    width: 2.4rem;
    height: 2.4rem;
    /* Sometimes we need both */
    /* fill: var(--color-grey-500);
    stroke: var(--color-grey-500); */
    color: var(--color-grey-500);
  }
`;

const ModalContext = createContext();

function Modal({ children }) {
  const [openModals, setOpenModals] = useState("");

  const close = () => setOpenModals("");
  const open = (name) => setOpenModals(name);
  
  return (
    <ModalContext.Provider value={{ openModals, open, close }}>
      {children}
    </ModalContext.Provider>
  );
}

function Open({ children, opens: opensWindowName }) {
  const { open } = useContext(ModalContext);
  // cloneElement is uncommon and can lead to fragile code (check other alternatives)

  return (
    cloneElement(children, { onClick: () => open(opensWindowName) })
  );
}


function Window({ children, name }) {
  const { openModals, close } = useContext(ModalContext);
  const ref = useOutsideClick(close);
  
  if (name !== openModals) return null;

  return createPortal(
    <>
      <Overlay>
        <StyledModal ref={ref}>
          <Button onClick={close}><HiXMark/></Button>
          <div>
          {cloneElement(children, { onCloseModal: close})}
          </div>
        </StyledModal>
      </Overlay>
    </>,
    document.body
  );
}

Modal.Open = Open;
Modal.Window = Window;


// function Modal({ children, onClose }) {
//   return createPortal(
//     <>
//       <Overlay onClick={onClose}>
//         <StyledModal>
//           <Button onClick={onClose}><HiXMark/></Button>
//           <div>
//           {children}
//           </div>
//         </StyledModal>
//       </Overlay>
//     </>,
//     document.body
//   );
// }

export default Modal;
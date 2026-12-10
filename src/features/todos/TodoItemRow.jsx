import styled from "styled-components";
import { useState } from "react";
import { format } from "date-fns";
import { HiPencil, HiTrash, HiSquare2Stack, HiMiniEye, HiMiniEyeSlash } from "react-icons/hi2";
import Table from "../../ui/Table";
import Modal from "../../ui/Modal";
import Menus from "../../ui/Menus";
import Tag from "../../ui/Tag";
import ConfirmDelete from "../../ui/ConfirmDelete";
import TodoItemForm from "./TodoItemForm";
import { useDeleteTodoItem, useEditTodoItem } from "./useCrudTodoItems";
import Checkbox from "../../ui/Checkbox.jsx";
import ButtonIcon from "../../ui/ButtonIcon.jsx";
import {TODO_MODE_ALL, TODO_MODE_VIEW} from "../../utils/constants.js";

const TodoItem = styled.div`
    font-size: 1.6rem;
    font-weight: 600;
    color: var(--color-grey-600);
    font-family: "Sono";

`;

const Stacked = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.2rem;

  & span:first-child {
    font-weight: 500;
  }

  & span:last-child {
    color: var(--color-grey-500);
    font-size: 1.2rem;
  }
`;

const Description = styled.p`
    margin-top: 0.4rem;
    color: var(--color-grey-500);
    white-space: pre-line; /* keep line breaks typed in the description */
`;

// Tags (always shown) + link and date (shown with the details)
const Meta = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.6rem 1.2rem;
    margin-top: 0.4rem;
    font-size: 1.3rem;
    color: var(--color-grey-500);

    & a {
        color: var(--color-brand-600);
        text-decoration: underline;
    }
`;

const Actions = styled.div`
    display: flex;
    justify-content: flex-end;
`;

function TodoItemRow({ todo, tagColoursMap, accessLevel, isSelecting = false, isSelected = false, onToggleSelect }) {
    // Each row remembers on its own whether its details are expanded
    const [showDetails, setShowDetails] = useState(false);
    const { deleteTodoItem, isDeleting } = useDeleteTodoItem();
    const { editTodoItem, isEditing } = useEditTodoItem();

//    console.log(`Todo Item Row: ${JSON.stringify(todo)}`);
    const {
        id,
        created_at,
        name,
        description,
        tags,
        url,
        list_id,
        checked = false,
    } = todo;
    // Convert null/undefined/empty to false, only true is true
    const isChecked = checked === true;

    function toggleDetails() {
        setShowDetails((show) => !show);
    }

    function handleCheck() {
        // console.log(`ToDo: ${todo}`);
        editTodoItem({
            newTodoItem: {id: todo.id,
                name: todo.name,
                description: todo.description,
                url: todo.url,
                tags: todo.tags,
                list_id: todo.list_id,
                checked: !checked},
            id: id,
        });
    }

    function getTagColourClass(tag) {
        return tagColoursMap[tag.toUpperCase()] || "tag1";
    }

    return (
        <Table.Row>
            {/* Extra first column, only shown while the table is in "Select" mode */}
            {isSelecting && (
                <Checkbox
                    id={`select-item-${id}`}
                    checked={isSelected}
                    onChange={() => onToggleSelect(id)}
                    aria-label={`Select "${name}"`}
                />
            )}
            <div>
            <TodoItem>
                <Checkbox id={id} checked={isChecked} onChange={handleCheck} disabled={accessLevel <= TODO_MODE_VIEW}/>
            </TodoItem>
            </div>
            <div>
                <TodoItem>
                    <div style={(isChecked ? {textDecoration: 'line-through', textDecorationStyle: 'double', color: 'grey'}: {})}>
                        <span>{name}</span>
                    </div>
                </TodoItem>

                {/* Details are rendered only when the eye button has expanded this row */}
                {showDetails && description && <Description>{description}</Description>}

                <Meta>
                    {(tags || []).map((t) => (
                        <Tag key={t} type={getTagColourClass(t)}>{t}</Tag>
                    ))}
                    {showDetails && url && (
                        <a href={url} target="_blank" rel="noopener noreferrer">Link</a>
                    )}
                    {showDetails && <span>{format(new Date(created_at), "MMM dd yyyy")}</span>}
                </Meta>
            </div>
            <Actions>
                <ButtonIcon
                    onClick={toggleDetails}
                    aria-label={showDetails ? "Hide details" : "Show details"}
                    aria-expanded={showDetails}
                >
                    {showDetails ? <HiMiniEyeSlash/> : <HiMiniEye/>}
                </ButtonIcon>
                <Modal>
                    {/* Modal.Open wraps the whole ButtonIcon, so clicking anywhere on the button
                        opens the modal (before, only the small icon inside it was clickable) */}
                    {accessLevel > TODO_MODE_VIEW && (
                        <Modal.Open opens="edit-todo-item">
                            <ButtonIcon aria-label={`Edit "${name}"`}><HiPencil/></ButtonIcon>
                        </Modal.Open>
                    )}
                    {accessLevel >= TODO_MODE_ALL && (
                        <Modal.Open opens="delete-todo-item">
                            <ButtonIcon aria-label={`Delete "${name}"`}><HiTrash/></ButtonIcon>
                        </Modal.Open>
                    )}
                    <Modal.Window name="edit-todo-item">
                        <TodoItemForm todoItemToEdit={todo} />
                    </Modal.Window>

                    <Modal.Window name="delete-todo-item">
                        <ConfirmDelete
                            resourceName="todo item"
                            disabled={isDeleting}
                            onConfirm={() => deleteTodoItem(id)}
                        />
                    </Modal.Window>
                </Modal>
            </Actions>
        </Table.Row>
    );
}

export default TodoItemRow;
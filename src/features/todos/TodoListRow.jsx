import styled from "styled-components";
import { format } from "date-fns";
import Table from "../../ui/Table";
import Modal from "../../ui/Modal";
import ButtonIcon from "../../ui/ButtonIcon";
import ConfirmDelete from "../../ui/ConfirmDelete";
import {NavLink} from "react-router-dom";
import { HiMiniUsers, HiTrash } from "react-icons/hi2";

import TodoShareForm from "./TodoShareForm";
import { useUser } from "../authentication/useUser.js";
import { useDeleteTodoList } from "./useCrudTodoList.js";

const TodoList = styled.div`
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

const Amount = styled.div`
    font-family: "Sono";
    font-weight: 500;
`;

const Actions = styled.div`
    display: flex;
    justify-content: flex-end;
    gap: 0.4rem;
`;

function TodoListRow({todo: {
                         list_id: id,
                         created_at,
                         name,
                         description,
                         list_owner,
                     },
                     isDesktop,
                     }) {
    const { user } = useUser();
    const { deleteTodoList, isDeleting } = useDeleteTodoList();
    // Only the owner may share or delete a list. People it was shared with only see it.
    const isOwner = user?.user.id === list_owner;

    return (
        <Table.Row>
            {isDesktop && <TodoList>{id}</TodoList>}
            <div><NavLink to={`/todo-list/${id}`}>{name}</NavLink></div>
            {isDesktop && <div>{description}</div>}
            {isDesktop && <div>{format(new Date(created_at), "MMM dd yyyy")}</div>}

            {/* Always render this cell (even if empty) so the grid columns stay aligned */}
            <Actions>
                {isOwner && (
                    <Modal>
                        {/* Modal.Open wraps the whole button, so clicking anywhere on it opens the modal */}
                        <Modal.Open opens="edit-todo-share">
                            <ButtonIcon aria-label={`Share "${name}"`}><HiMiniUsers/></ButtonIcon>
                        </Modal.Open>
                        <Modal.Open opens="delete-todo-list">
                            <ButtonIcon aria-label={`Delete "${name}"`}><HiTrash/></ButtonIcon>
                        </Modal.Open>

                        <Modal.Window name="edit-todo-share">
                            <TodoShareForm list_id={id} />
                        </Modal.Window>
                        <Modal.Window name="delete-todo-list">
                            <ConfirmDelete
                                resourceName="todo list"
                                message={`Are you sure you want to delete "${name}"? All of its todo items and sharing settings will be deleted too. This action cannot be undone.`}
                                disabled={isDeleting}
                                onConfirm={() => deleteTodoList(id)}
                            />
                        </Modal.Window>
                    </Modal>
                )}
            </Actions>
        </Table.Row>
    );
}

export default TodoListRow;

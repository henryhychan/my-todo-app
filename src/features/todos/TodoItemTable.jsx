import { useState } from "react";
import styled from "styled-components";
import Table from "../../ui/Table";
import Menus from "../../ui/Menus";
import Modal from "../../ui/Modal";
import Button from "../../ui/Button";
import Checkbox from "../../ui/Checkbox.jsx";
import ConfirmDelete from "../../ui/ConfirmDelete.jsx";
import { useDeleteTodoItems, useFetchTodoItemTags } from "./useCrudTodoItems";
import TodoItemRow from "./TodoItemRow";
import TodoItemForm from "./TodoItemForm";
import Empty from "../../ui/Empty";
import {TODO_MODE_ALL, TODO_MODE_VIEW} from "../../utils/constants.js";

const Section = styled.div`
    display: flex;
    flex-direction: column;
    gap: 1.2rem;
`;

const BulkActions = styled.div`
    display: flex;
    align-items: center;
    justify-content: flex-end;
    flex-wrap: wrap;
    gap: 1.2rem;
    font-size: 1.4rem;
`;

function TodoItemTable({todoItems, accessLevel}) {
    const { tags = [] } = useFetchTodoItemTags();
    const { deleteTodoItems, isDeleting } = useDeleteTodoItems();
    // Multi-select state. Hooks must always run in the same order,
    // so they have to be called BEFORE the early `return` further down.
    const [isSelecting, setIsSelecting] = useState(false);
    const [selectedIds, setSelectedIds] = useState([]);

    const tagsColourMap = {};

    tags.forEach((tagObj, index) => {
        const colourIndex = index % 10; // Assuming 5 different colours
        tagsColourMap[tagObj.toUpperCase()] = `tag${colourIndex + 1}`;
    });

    if (!todoItems || todoItems.length === 0) {
        // Still offer the "Add" button, otherwise an empty list could never get its first item
        return (
            <>
                <Empty resourceName="Todo Items" />
                <AddTodoItem accessLevel={accessLevel} />
            </>
        );
    }

    // Same permission rule as the single-item delete button in TodoItemRow
    const canDelete = accessLevel >= TODO_MODE_ALL;
    const showSelection = canDelete && isSelecting;

    // Derived state — calculated on every render, no useEffect needed.
    // Only selected items that are still VISIBLE count: if the search box or filter
    // hides an item after it was ticked, it must not be deleted by surprise.
    const visibleIds = todoItems.map((todo) => todo.id);
    const selectedVisibleIds = selectedIds.filter((id) => visibleIds.includes(id));
    const selectedCount = selectedVisibleIds.length;
    const allSelected = selectedCount === visibleIds.length;
    const itemsLabel = selectedCount === 1 ? "1 todo item" : `${selectedCount} todo items`;

    function toggleSelect(id) {
        // Functional update: always based on the latest state, never mutate the old array
        setSelectedIds((ids) => ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]);
    }

    function toggleSelectAll() {
        setSelectedIds(allSelected ? [] : visibleIds);
    }

    function stopSelecting() {
        setIsSelecting(false);
        setSelectedIds([]);
    }

    function handleDeleteSelected() {
        // Leaving selection mode on success also closes the confirm dialog,
        // because that Modal lives inside the selection bar, which then unmounts.
        deleteTodoItems(selectedVisibleIds, { onSuccess: stopSelecting });
    }

    return (
        <>
            <Section>
                {canDelete && (
                    <BulkActions>
                        {isSelecting ? (
                            <>
                                <span>{selectedCount} selected</span>
                                <Modal>
                                    <Modal.Open opens="delete-selected-items">
                                        <Button
                                            variation="danger"
                                            size="small"
                                            disabled={selectedCount === 0 || isDeleting}
                                        >
                                            Delete selected
                                        </Button>
                                    </Modal.Open>
                                    <Modal.Window name="delete-selected-items">
                                        <ConfirmDelete
                                            resourceName={itemsLabel}
                                            message={`Are you sure you want to delete the ${itemsLabel} you selected? This action cannot be undone.`}
                                            disabled={isDeleting}
                                            onConfirm={handleDeleteSelected}
                                        />
                                    </Modal.Window>
                                </Modal>
                                <Button variation="secondary" size="small" onClick={stopSelecting}>
                                    Cancel
                                </Button>
                            </>
                        ) : (
                            <Button variation="secondary" size="small" onClick={() => setIsSelecting(true)}>
                                Select
                            </Button>
                        )}
                    </BulkActions>
                )}

                <Menus>
                    {/* last column is "auto" so the eye / edit / delete buttons always fit */}
                    <Table columns={showSelection ? "3.2rem 0.3fr 4.2fr auto" : "0.3fr 4.2fr auto"}>
                        <Table.Header>
                            {showSelection && (
                                <Checkbox
                                    id="select-all-items"
                                    checked={allSelected}
                                    onChange={toggleSelectAll}
                                    aria-label="Select all visible items"
                                />
                            )}
                            <div>#</div>
                            <div>Task/Item</div>
                            <div></div>
                        </Table.Header>

                        <Table.Body
                            data={todoItems}
                            render={(todo) => (
                                <TodoItemRow
                                    key={todo.id}
                                    todo={todo}
                                    tagColoursMap={tagsColourMap}
                                    accessLevel={accessLevel}
                                    isSelecting={showSelection}
                                    isSelected={selectedVisibleIds.includes(todo.id)}
                                    onToggleSelect={toggleSelect}
                                />
                            )}
                        />
                    </Table>
                </Menus>
            </Section>

            <AddTodoItem accessLevel={accessLevel} />
        </>
    );
}

// Button + modal form for creating new todo items (users with edit access or higher)
function AddTodoItem({ accessLevel }) {
    if (accessLevel <= TODO_MODE_VIEW) return null;

    return (
        <Modal>
            <Modal.Open opens="todo-item-form">
                <Button variation="primary">Add New Todo Item</Button>
            </Modal.Open>
            <Modal.Window name="todo-item-form">
                <TodoItemForm />
            </Modal.Window>
        </Modal>
    );
}

export default TodoItemTable;

import Heading from "../ui/Heading";
import Row from "../ui/Row";
import Select from "../ui/Select";
import Spinner from "../ui/Spinner";
import Empty from "../ui/Empty";
import TodoItemTable from "../features/todos/TodoItemTable";
import { useUser } from "../features/authentication/useUser.js";
import { useFetchTodoList } from "../features/todos/useCrudTodoList.js";
import { useFetchTodoItems, useCreateTodoItem, useFetchTodoShareItems } from "../features/todos/useCrudTodoItems.js";
import { useSearchParams, useParams } from "react-router";
import { useState, useMemo } from "react";
import TodoItemTableOperations from "../features/todos/TodoItemTableOperations.jsx";
import { TODO_MODE_NO_ACCESS, TODO_MODE_ALL } from "../utils/constants.js";
import {toast} from "react-hot-toast";

function TodoItems() {
    const { list_id } = useParams();
    const { user } = useUser();
    const [ searchParams ] = useSearchParams();
    // const { isLoading, todo_list = [], error} = useFetchTodoList(list_id);
    const { isLoading: isLoadingItems, todos_items } = useFetchTodoItems();
    const { isLoading, todo_list = [], error} = useFetchTodoList(list_id);

//    const { isLoading: isLoadingItems, todos_items } = useFetchTodoShareItems();
    const [ itemInput, setItemInput ] = useState("");
    const checked = searchParams.get("checked");

    const { createTodoItem } = useCreateTodoItem();

    function inTags(tag, value) {
        return tag.toLowerCase().startsWith(value);
    }

    // derive filtered list from source (todos_items) and inputs
    const itemsAfterCheckedFilter = useMemo(() => {
        if (!Array.isArray(todos_items)) return [];
        if (checked === null || checked === "all") return todos_items;
        if (checked === "true") return todos_items.filter(i => i.checked === true);
        if (checked === "false") return todos_items.filter(i => i.checked === null || i.checked === false);
        return todos_items;
    }, [todos_items, checked]);

    const filteredTodos = useMemo(() => {
        // Split on any whitespace and drop empty strings (e.g. from double spaces)
        const searchWords = itemInput.trim().toLowerCase().split(/\s+/).filter(Boolean);

        // Work on a LOCAL variable. Reassigning a variable from outside the hook
        // (as before) only works by accident and ESLint warns about it.
        let result = itemsAfterCheckedFilter;

        // search multiple words & tags: every word narrows the result further
        for (const word of searchWords) {
            if (word.startsWith("#") && word.length > 2) {
                const tag = word.slice(1);
                result = result.filter((todo) => (todo.tags ?? []).some((t) => t.toLowerCase().includes(tag)));
            } else {
                result = result.filter((todo) => (todo.name || "").toLowerCase().includes(word));
            }
        }

        return result;
    }, [itemsAfterCheckedFilter, itemInput]);

    if (isLoading || isLoadingItems) return (<Spinner/>);

    if (!todo_list || todo_list.length === 0) return (
        <>
            <Empty resourceName="Todo List"/>
            <p>Create a new ToDo List</p>
        </>
    );
    const list = todo_list[0];

     function handleInputChange(e) {
         e.preventDefault();
         const inputValue = e.target.value;
         setItemInput(inputValue);
     }

     function handleClearInput() {
         setItemInput("");
     }

     function handleAdd(e) {
         e.preventDefault();
//         console.log("Add button clicked");
//         console.log(`Input Changed: ${itemInput}`);
         // console.log(`Filtered Items: ${JSON.stringify(todo_items_filtered)}`);
         if (!itemInput || itemInput.trim() === "") {
             return;
         }

         if (filteredTodos.length > 0 &&
             (filteredTodos.filter((t) => t.name.trim() === itemInput.trim()).length > 0)) {
             toast.error("Item already exists.");
             return;
         }

         createTodoItem({
             name: itemInput,
             list_id: list.list_id,
         });
         setItemInput(""); // clear input after creating
     }

     // `todo_list` comes from todos_share_list_view filtered by share_to = current user,
     // so `list.share_level` is already THIS user's level (not someone else's share).
     // The owner's row has share_level 0, so the owner check must come first.
     const access_level = list.list_owner === user?.user.id
         ? TODO_MODE_ALL
         : (list.share_level ?? TODO_MODE_NO_ACCESS);


     return (
         <>
             <Row type="horizontal">
                 <Heading as="h1">{list.name}</Heading>
             </Row>
             { access_level > TODO_MODE_NO_ACCESS ? (
             <>

                 <TodoItemTableOperations
                     handleInputChange={handleInputChange}
                     handleClearInput={handleClearInput}
                     handleAdd={handleAdd}
                     itemInput={itemInput}
                     accessLevel={access_level}/>
                 <TodoItemTable todoItems={filteredTodos} accessLevel={access_level}/>
             </>
             ) : (
                 <Empty resourceName={`privilege on "${list.name}"`}></Empty>
             )}
         </>
     );
 }

 export default TodoItems;

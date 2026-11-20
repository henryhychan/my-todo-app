import Table from "../../ui/Table";
import Menus from "../../ui/Menus";
import { useFetchTodoList } from "./useCrudTodoList";
import TodoListRow from "./TodoListRow";
import Spinner from "../../ui/Spinner.jsx";
import Empty from "../../ui/Empty.jsx";
import { useMediaQuery } from "react-responsive";
import { BREAKPOINT_DESKTOP } from "../../utils/constants.js";

function TodoListTable() {
  const isDesktop = useMediaQuery({ minWidth: BREAKPOINT_DESKTOP });
  const {isLoading, todo_list, error} = useFetchTodoList();

  if (isLoading) return <Spinner />;
  if (error) return <Empty resourceName="Todo List"/>;

  // The header and every row must render the same number of cells as there are columns.
  // Desktop: Id | Name | Description | Created On | actions    Mobile: Name | actions
  const columnStyle = isDesktop ? "0.6fr 2fr 2.4fr 1.4fr 9rem" : "1fr auto";

  return (
    <Menus>
      <Table columns={columnStyle}>
        <Table.Header>
          {isDesktop && <div>Id</div>}
          <div>Name</div>
          {isDesktop && <div>Description</div>}
          {isDesktop && <div>Created On</div>}
          <div></div>
        </Table.Header>

        <Table.Body
          data={todo_list}
          render={(todo) => (
            <TodoListRow key={todo.list_id} todo={todo} isDesktop={isDesktop} />
          )}
        />
      </Table>
    </Menus>
  );
}

export default TodoListTable;

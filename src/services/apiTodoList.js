import supabase from "./supabase";
import { getCurrentUser } from "./apiAuth.js";

export async function getTodoList(id) {
    const user = await getCurrentUser();
//    console.log(user);

    let query = supabase.from('todos_list')
                .select("todos_list(*), todos_users(user_id)")
                .eq("user_id", user.user.id);

    if (id) {
        query = query.eq("todos_list(id)", id);
    }

//    console.log(query);
    const { data, error } = await query.select();

    if (error) {
        console.error(error);
        throw new Error("Todo List could not be loaded");
    }
    return data;
}

export async function getShareTodoList(id) {
    const user = await getCurrentUser();
//    console.log(user);

    // use shared todo lists
    let query = supabase.from('todos_share_list_view')
                .select("*")
                .eq("share_to", user.user.id);

    if (id) {
        query = query.eq("list_id", id);
    }


//    console.log(query);
    const { data, error } = await query.select();

    if (error) {
        console.error(error);
        throw new Error("Todo List could not be loaded");
    }
    return data;
}

export async function createTodoList(newList) {
    const user = await getCurrentUser();
//    console.log(user);
    const { data, error } = await supabase.from('todos_list')
                .insert([newList])
                .eq("user_id", user.user.id)
                .select();

    if (error) {
        console.error(error);
        throw new Error("Todo List could not be loaded");
    }
    return data;
}

export async function deleteTodoList(id) {
    if (!id) throw new Error("No Todo List id provided");

    // 1) Remove share records first. todos_share.list_id has no "ON DELETE CASCADE",
    //    so deleting a list that is shared with someone would fail on the foreign key.
    //    (todos_items DOES cascade, so the list's items are removed automatically in step 2.)
    const { error: shareError } = await supabase
        .from("todos_share")
        .delete()
        .eq("list_id", id);

    if (shareError) {
        console.error(shareError);
        throw new Error("Todo List sharing could not be removed");
    }

    // 2) Delete the list itself. `.select()` returns the deleted rows, so we can tell
    //    "nothing was deleted" (e.g. blocked by a row-level security policy) apart from success.
    const { data, error } = await supabase
        .from("todos_list")
        .delete()
        .eq("id", id)
        .select();

    if (error || !data?.length) {
        console.error(error);
        throw new Error("Todo List could not be deleted");
    }
    return data;
}

export async function getTodoItems() {
  const { data, error } = await supabase.from("todos_items").select("*");

  if (error) {
    console.error(error);
    throw new Error("Todo Items could not be loaded");
  }
  return data;
}


export async function getTodoShare() {
  const { data, error } = await supabase.from("todos_share").select("*");

  if (error) {
    console.error(error);
    throw new Error("Todo Sharing could not be loaded");
  }
  return data;
}
import { supabase } from "@/lib/supabase";

export async function saveEloraData(
  module: string,
  data: unknown
) {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    throw new Error("You must be logged in to save data.");
  }

  const { error } = await supabase
    .from("elora_data")
    .upsert(
      {
        user_id: user.id,
        module,
        data,
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: "user_id,module",
      }
    );

  if (error) {
    throw new Error(error.message);
  }
}

export async function getEloraData<T>(
  module: string,
  fallback: T
): Promise<T> {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    throw new Error("You must be logged in to retrieve data.");
  }

  const { data, error } = await supabase
    .from("elora_data")
    .select("data")
    .eq("user_id", user.id)
    .eq("module", module)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    return fallback;
  }

  return data.data as T;
}

export async function deleteEloraData(module: string) {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    throw new Error("You must be logged in to delete data.");
  }

  const { error } = await supabase
    .from("elora_data")
    .delete()
    .eq("user_id", user.id)
    .eq("module", module);

  if (error) {
    throw new Error(error.message);
  }
}
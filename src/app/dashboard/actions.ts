"use server";

import { redirect } from "next/navigation";
import { clearSession } from "@/lib/api/session";

export async function logOut() {
  await clearSession();
  redirect("/login");
}

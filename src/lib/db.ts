"use client";

import { init, id } from "@instantdb/react";
import schema from "../../instant.schema";

const appId = process.env.NEXT_PUBLIC_INSTANT_APP_ID ?? "";

export const db = init({
  appId: appId || "00000000-0000-0000-0000-000000000000",
  schema,
});

export { id };

export function hasInstantConfig(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_INSTANT_APP_ID);
}

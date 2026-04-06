import type { InstantRules } from "@instantdb/react";

const rules = {
  positions: {
    allow: {
      view: 'auth.id != null && auth.id == data.ref("owner.id")',
      create: 'auth.id != null && auth.id == newData.ref("owner.id")',
      update: 'auth.id != null && auth.id == data.ref("owner.id")',
      delete: 'auth.id != null && auth.id == data.ref("owner.id")',
    },
  },
} satisfies InstantRules;

export default rules;

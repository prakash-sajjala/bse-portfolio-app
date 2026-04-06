import { i } from "@instantdb/react";

const _schema = i.schema({
  entities: {
    $users: i.entity({
      email: i.string().unique().indexed().optional(),
    }),
    positions: i.entity({
      symbol: i.string().indexed(),
      quantity: i.number(),
      avgBuyPrice: i.number(),
      currency: i.string().optional(),
      createdAt: i.number().indexed(),
    }),
  },
  links: {
    positionOwner: {
      forward: {
        on: "positions",
        has: "one",
        label: "owner",
        required: true,
      },
      reverse: { on: "$users", has: "many", label: "positions" },
    },
  },
});

type _AppSchema = typeof _schema;
interface AppSchema extends _AppSchema {}
const schema: AppSchema = _schema;

export type { AppSchema };
export default schema;

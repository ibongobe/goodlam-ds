import { createContext } from "react";

export type ListItemSize = "40" | "36" | "32" | "28";

/** Set by a Popover so the ListItem rows inside share its size. */
export const ListItemSizeContext = createContext<ListItemSize | null>(null);

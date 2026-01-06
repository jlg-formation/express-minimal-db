import { ResourceItem } from "../types/ResourceItem.js";
import { RAMResource } from "./RAMResource.js";

export type ResourceOptions<T extends ResourceItem> =
  | { type: "RAM" }
  | { type: "File" }
  | { type: "MariaDB" };

export const resource = <T extends ResourceItem>(
  name: string,
  options: ResourceOptions<T>
) => {
  if (options.type === "RAM") {
    return RAMResource<T>(name);
  }
  throw new Error("Resource type not implemented.");
};

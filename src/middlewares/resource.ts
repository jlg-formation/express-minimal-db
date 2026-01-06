import { ResourceItem } from "../types/ResourceItem.js";
import { RAMResource, RAMResourceOptions } from "./RAMResource.js";

export type ResourceOptions<T extends ResourceItem> =
  | { type: "RAM"; ram: RAMResourceOptions<T> }
  | { type: "File" }
  | { type: "MariaDB" };

export const resource = <T extends ResourceItem>(
  name: string,
  options: ResourceOptions<T>
) => {
  if (options.type === "RAM") {
    return RAMResource<T>(name, options.ram);
  }
  throw new Error("Resource type not implemented.");
};

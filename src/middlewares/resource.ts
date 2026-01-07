import { ResourceItem } from "../types/ResourceItem.js";
import { RAMResource, type ValidateNew } from "./RAMResource.js";
import { MariaDBResource } from "./MariaDBResource.js";

export type ResourceOptions<T extends ResourceItem> =
  | { type: "RAM" }
  | { type: "File" }
  | { type: "MariaDB" };

export type ResourceConfig<T extends ResourceItem> = {
  validateNew?: ValidateNew<T>;
};

export const resource = <T extends ResourceItem>(
  name: string,
  options: ResourceOptions<T>,
  config: ResourceConfig<T> = {}
) => {
  if (options.type === "RAM") {
    return RAMResource<T>(name, { validateNew: config.validateNew });
  }
  if (options.type === "MariaDB") {
    return MariaDBResource<T>(name, { validateNew: config.validateNew });
  }
  throw new Error(`Resource type not implemented: ${options.type}`);
};

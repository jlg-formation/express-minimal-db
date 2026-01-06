import { RAMResource } from "./RAMResource.js";

export interface ResourceOptions {
  type: "RAM" | "File" | "MariaDB";
}

export const resource = (name: string, options: ResourceOptions) => {
  if (options.type === "RAM") {
    return RAMResource(name, options);
  }
  throw new Error("Resource type not implemented.");
};

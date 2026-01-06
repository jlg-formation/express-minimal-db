import { readFileSync } from "node:fs";

type id = number;

const a: id = 12;
console.log("a: ", a);

const content = readFileSync("./package.json", "utf-8");
console.log("content: ", content);

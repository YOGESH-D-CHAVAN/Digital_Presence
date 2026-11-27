import { Item } from "../models/example.model";

// In-memory data store for demonstration
let items: Item[] = [
  {
    id: "1",
    title: "Next.js 16 + React 19 Frontend",
    description: "Modern frontend configured with App Router and Tailwind CSS v4.",
    createdAt: new Date().toISOString(),
  },
  {
    id: "2",
    title: "Node.js + Express Backend",
    description: "Robust modular REST API built with TypeScript and best practices.",
    createdAt: new Date().toISOString(),
  },
];

export const exampleService = {
  getAll: (): Item[] => {
    return items;
  },

  getById: (id: string): Item | undefined => {
    return items.find((item) => item.id === id);
  },

  create: (title: string, description: string): Item => {
    const newItem: Item = {
      id: (items.length + 1).toString(),
      title,
      description,
      createdAt: new Date().toISOString(),
    };
    items.push(newItem);
    return newItem;
  },
};

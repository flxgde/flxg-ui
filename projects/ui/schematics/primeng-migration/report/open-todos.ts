const TODO = /TODO\(flxg-migration\):?\s*(.*?)\s*(?:-->|\*\/|$)/g;

export interface OpenTodo {
  line: number;
  text: string;
}

/** The `TODO(flxg-migration)` comments in a file (comment syntax removed). */
export function findTodos(source: string): OpenTodo[] {
  const todos: OpenTodo[] = [];
  source.split(/\r?\n/).forEach((text, i) => {
    for (const match of text.matchAll(TODO)) todos.push({ line: i + 1, text: match[1] });
  });
  return todos;
}

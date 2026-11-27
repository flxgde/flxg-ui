import { cellEditingTodos } from './cell-editing';
import { reorderTodos } from './reorder';
import type { TodoPattern } from './types';

/** Table-specific TODO patterns (cell editing, column reorder). */
export const tableTodos: TodoPattern[] = [...cellEditingTodos, ...reorderTodos];

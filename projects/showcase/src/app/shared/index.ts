import { ScApi } from './api-table';
import { ScDemo } from './demo';
import { ScPage } from './page';

export * from './api-groups';
export * from './api-row';
export * from './code';
export * from './option-api';
export * from './section';
export { ScApi, ScDemo, ScPage };

/** All documentation building blocks, for `imports: [SC_DOC]`. */
export const SC_DOC = [ScPage, ScDemo, ScApi] as const;

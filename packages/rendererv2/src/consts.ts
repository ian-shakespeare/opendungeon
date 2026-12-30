export const MAX_ATTRIBUTE_BYTE_SIZE = 32 * 1024; // 32KB

export type GLCollectionType = "SCALAR" | "VEC2" | "VEC3" | "VEC4" | "MAT2" | "MAT3" | "MAT4";

export const COLLECTION_TYPE_ELEMENT_COUNT_LOOKUP: Record<GLCollectionType, number> = {
  SCALAR: 1,
  VEC2: 2,
  VEC3: 3,
  VEC4: 4,
  MAT2: 4,
  MAT3: 9,
  MAT4: 16,
};

export const GL_BYTE = 5120;
export const GL_UNSIGNED_BYTE = 5121;
export const GL_SHORT = 5122;
export const GL_UNSIGNED_SHORT = 5123;
export const GL_INT = 5124;
export const GL_UNSIGNED_INT = 5125;
export const GL_FLOAT = 5126;

export type GLComponentType =
  | typeof GL_BYTE
  | typeof GL_UNSIGNED_BYTE
  | typeof GL_SHORT
  | typeof GL_UNSIGNED_SHORT
  | typeof GL_INT
  | typeof GL_UNSIGNED_INT
  | typeof GL_FLOAT;

export const COMPONENT_TYPE_BYTE_SIZE_LOOKUP: Record<GLComponentType, number> = {
  [GL_BYTE]: 1,
  [GL_UNSIGNED_BYTE]: 1,
  [GL_SHORT]: 2,
  [GL_UNSIGNED_SHORT]: 2,
  [GL_INT]: 4,
  [GL_UNSIGNED_INT]: 4,
  [GL_FLOAT]: 4,
};

export const TRS_ELEMENT_COUNT = 10;
export const TRS_BYTE_SIZE = TRS_ELEMENT_COUNT * COMPONENT_TYPE_BYTE_SIZE_LOOKUP[GL_FLOAT];

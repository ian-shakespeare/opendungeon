import type { Attribute } from "./attributes";

export class AttributePolicy {
  /**
   * Validate the given attribute layout.
   *
   * @throws {TypeError} - Layout is invalid.
   */
  static validateLayout(layout: Attribute[]) {
    const existingNames = new Set<string>();
    for (const { name } of layout) {
      if (existingNames.has(name)) {
        throw new TypeError(`Invalid attribute name. "${name}" appears multiple times.`);
      }
      existingNames.add(name);
    }
  }
}

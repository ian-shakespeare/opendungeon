import { AttributePolicy } from "./attributepolicy";
import { PositionAttribute, type Attribute } from "./attributes";
import { describe, expect, test } from "bun:test";

describe.concurrent("AttributePolicy", () => {
  test("validateLayout throws on duplicate name", () => {
    const layout: Attribute[] = [PositionAttribute, PositionAttribute];
    expect(() => AttributePolicy.validateLayout(layout)).toThrow(
      new TypeError(`Invalid attribute name. "a_position" appears multiple times.`),
    );
  });
});

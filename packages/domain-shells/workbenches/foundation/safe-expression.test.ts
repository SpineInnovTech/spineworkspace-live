import { describe, expect, it } from "vitest";

import {
  evaluateArithmeticExpression,
  MetricExpressionError,
} from "./safe-expression";

describe("evaluateArithmeticExpression — valid metric expressions", () => {
  it("evaluates plain arithmetic", () => {
    expect(evaluateArithmeticExpression("1 + 2")).toBe(3);
    expect(evaluateArithmeticExpression("10 - 4")).toBe(6);
    expect(evaluateArithmeticExpression("6 * 7")).toBe(42);
    expect(evaluateArithmeticExpression("81 / 9")).toBe(9);
  });

  it("honours operator precedence and parentheses", () => {
    expect(evaluateArithmeticExpression("2 + 3 * 4")).toBe(14);
    expect(evaluateArithmeticExpression("(2 + 3) * 4")).toBe(20);
    expect(evaluateArithmeticExpression("((1 + 2) * (3 + 4)) / 7")).toBe(3);
  });

  it("supports unary sign and decimals", () => {
    expect(evaluateArithmeticExpression("-5 + 10")).toBe(5);
    expect(evaluateArithmeticExpression("-(2 + 3)")).toBe(-5);
    expect(evaluateArithmeticExpression("1.5 * 4")).toBe(6);
    expect(evaluateArithmeticExpression("0.1 + 0.2")).toBeCloseTo(0.3, 10);
  });

  it("tolerates surrounding whitespace", () => {
    expect(evaluateArithmeticExpression("   2 * 3   ")).toBe(6);
    expect(evaluateArithmeticExpression("1 +\n 2")).toBe(3);
  });
});

describe("evaluateArithmeticExpression — rejects malicious expressions", () => {
  const malicious = [
    "process.exit(1)",
    "globalThis",
    "require('fs')",
    "require('child_process').execSync('rm -rf /')",
    "constructor.constructor('return process')()",
    "(function(){ return this; })()",
    "(()=>{ throw 1; })()",
    "new Function('return 1')()",
    "eval('1+1')",
    "1; console.log('pwned')",
    "1, 2",
    "this",
    "window.location",
    "`${process.env}`",
    "''.constructor",
    "[].constructor",
    "__proto__",
    "Object.keys({})",
    "fetch('https://evil.example')",
    "while(true){}",
    "x = 5",
    "2 ** 3",
  ];

  it.each(malicious)("rejects %j without executing it", (expr) => {
    expect(() => evaluateArithmeticExpression(expr)).toThrow(MetricExpressionError);
  });

  it("rejects mismatched parentheses", () => {
    expect(() => evaluateArithmeticExpression("(1 + 2")).toThrow(MetricExpressionError);
    expect(() => evaluateArithmeticExpression("1 + 2)")).toThrow(MetricExpressionError);
    expect(() => evaluateArithmeticExpression("()")).toThrow(MetricExpressionError);
  });

  it("rejects trailing garbage after a valid prefix", () => {
    expect(() => evaluateArithmeticExpression("1 + 2 process.exit(1)")).toThrow(
      MetricExpressionError
    );
    expect(() => evaluateArithmeticExpression("1 + 2;")).toThrow(MetricExpressionError);
  });

  it("rejects empty and non-string input", () => {
    expect(() => evaluateArithmeticExpression("")).toThrow(MetricExpressionError);
    expect(() => evaluateArithmeticExpression("   ")).toThrow(MetricExpressionError);
  });

  it("rejects division by zero instead of producing Infinity", () => {
    expect(() => evaluateArithmeticExpression("1 / 0")).toThrow(MetricExpressionError);
    expect(() => evaluateArithmeticExpression("5 / (2 - 2)")).toThrow(MetricExpressionError);
  });

  it("does not mutate global state when rejecting", () => {
    const marker = "__safe_expression_pwned__";
    expect(() =>
      evaluateArithmeticExpression(`globalThis.${marker} = true`)
    ).toThrow(MetricExpressionError);
    expect((globalThis as Record<string, unknown>)[marker]).toBeUndefined();
  });
});

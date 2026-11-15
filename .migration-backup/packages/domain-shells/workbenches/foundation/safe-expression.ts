/**
 * Restricted arithmetic expression evaluator — a safe replacement for `eval()`.
 *
 * Threat model: metric formulas are supplied as plain strings and may originate
 * from configuration or external records. Evaluating them with `eval()` allows
 * arbitrary JavaScript execution (property access, function calls, assignment,
 * statements) which is a remote-code-execution vector. This module parses the
 * expression against a strict grammar and refuses anything outside it.
 *
 * Supported grammar:
 *
 *   expr    := term (('+' | '-') term)*
 *   term    := unary (('*' | '/') unary)*
 *   unary   := ('+' | '-') unary | primary
 *   primary := number | '(' expr ')'
 *
 * That is: numeric literals, the four operators + - * /, unary sign, and
 * parentheses. Identifiers, function calls, member access, assignment, string
 * literals, statement separators and every other JavaScript surface are
 * rejected by throwing {@link MetricExpressionError}.
 *
 * Evaluation is fail-closed: any token or structure outside the grammar throws,
 * and callers are expected to surface a neutral value (0) rather than execute
 * the input. Division by zero is rejected rather than producing Infinity.
 */

export class MetricExpressionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MetricExpressionError";
  }
}

type Token =
  | { kind: "number"; value: number }
  | { kind: "op"; value: "+" | "-" | "*" | "/" }
  | { kind: "lparen" }
  | { kind: "rparen" };

function tokenize(src: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];

    if (c === " " || c === "\t" || c === "\n" || c === "\r") {
      i++;
      continue;
    }

    if (c >= "0" && c <= "9") {
      let j = i;
      while (j < src.length && src[j] >= "0" && src[j] <= "9") j++;
      if (src[j] === ".") {
        j++;
        while (j < src.length && src[j] >= "0" && src[j] <= "9") j++;
      }
      const raw = src.slice(i, j);
      const value = Number(raw);
      if (!Number.isFinite(value)) {
        throw new MetricExpressionError(`Invalid numeric literal: ${raw}`);
      }
      tokens.push({ kind: "number", value });
      i = j;
      continue;
    }

    if (c === "+" || c === "-" || c === "*" || c === "/") {
      tokens.push({ kind: "op", value: c });
      i++;
      continue;
    }

    if (c === "(") {
      tokens.push({ kind: "lparen" });
      i++;
      continue;
    }

    if (c === ")") {
      tokens.push({ kind: "rparen" });
      i++;
      continue;
    }

    // Any other character — identifiers, quotes, dots, brackets, semicolons,
    // backticks, etc. — is outside the grammar and is rejected outright.
    throw new MetricExpressionError(`Unsupported token in expression: ${JSON.stringify(c)}`);
  }
  return tokens;
}

/**
 * Evaluate a restricted arithmetic expression.
 *
 * @throws {MetricExpressionError} when the input is not a valid expression of
 * the supported grammar (including any attempt to smuggle JavaScript).
 */
export function evaluateArithmeticExpression(expression: string): number {
  if (typeof expression !== "string" || expression.trim().length === 0) {
    throw new MetricExpressionError("Expression must be a non-empty string");
  }

  const tokens = tokenize(expression);
  let pos = 0;

  const peek = (): Token | undefined => tokens[pos];
  const next = (): Token => {
    const token = tokens[pos];
    if (token === undefined) throw new MetricExpressionError("Unexpected end of expression");
    pos++;
    return token;
  };

  function parseExpression(): number {
    let value = parseTerm();
    for (;;) {
      const token = peek();
      if (token?.kind === "op" && (token.value === "+" || token.value === "-")) {
        next();
        const rhs = parseTerm();
        value = token.value === "+" ? value + rhs : value - rhs;
      } else {
        break;
      }
    }
    return value;
  }

  function parseTerm(): number {
    let value = parseUnary();
    for (;;) {
      const token = peek();
      if (token?.kind === "op" && (token.value === "*" || token.value === "/")) {
        next();
        const rhs = parseUnary();
        if (token.value === "*") {
          value = value * rhs;
        } else {
          if (rhs === 0) throw new MetricExpressionError("Division by zero");
          value = value / rhs;
        }
      } else {
        break;
      }
    }
    return value;
  }

  function parseUnary(): number {
    const token = peek();
    if (token?.kind === "op" && (token.value === "+" || token.value === "-")) {
      next();
      const operand = parseUnary();
      return token.value === "-" ? -operand : operand;
    }
    return parsePrimary();
  }

  function parsePrimary(): number {
    const token = next();
    if (token.kind === "number") return token.value;
    if (token.kind === "lparen") {
      const value = parseExpression();
      const closing = next();
      if (closing.kind !== "rparen") {
        throw new MetricExpressionError("Mismatched parentheses");
      }
      return value;
    }
    throw new MetricExpressionError(`Unexpected token in expression`);
  }

  const result = parseExpression();

  if (pos !== tokens.length) {
    throw new MetricExpressionError("Trailing tokens after expression");
  }
  if (!Number.isFinite(result)) {
    throw new MetricExpressionError("Expression did not produce a finite number");
  }
  return result;
}

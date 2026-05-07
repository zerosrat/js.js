/**
 * Simple JavaScript Engine - Main entry point
 */

import { Lexer } from './lexer.js';
import { Parser } from './parser.js';
import { Interpreter } from './interpreter.js';
import { ASTUtils } from './ast.js';

export class SimpleJSEngine {
  constructor() {
    this.interpreter = new Interpreter();
  }

  // Execute JavaScript source code
  run(code) {
    try {
      // 1. Lexical analysis
      const lexer = new Lexer(code);
      const tokens = lexer.tokenize();

      // 2. Syntax analysis
      const parser = new Parser(tokens);
      const ast = parser.parseProgram();

      // 3. Interpret / evaluate
      const result = this.interpreter.interpret(ast);

      return {
        success: true,
        result: result,
        ast: ast,
        tokens: tokens
      };

    } catch (error) {
      return {
        success: false,
        error: error.message,
        stack: error.stack
      };
    }
  }

  // Perform lexical analysis only
  tokenize(code) {
    try {
      const lexer = new Lexer(code);
      return {
        success: true,
        tokens: lexer.tokenize()
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Perform lexical + syntax analysis only
  parse(code) {
    try {
      const lexer = new Lexer(code);
      const tokens = lexer.tokenize();
      const parser = new Parser(tokens);
      const ast = parser.parseProgram();

      return {
        success: true,
        ast: ast,
        tokens: tokens
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Get a human-readable string representation of the AST
  printAST(code) {
    const result = this.parse(code);
    if (result.success) {
      return ASTUtils.print(result.ast);
    } else {
      return `Error: ${result.error}`;
    }
  }

  // Get the AST as a JSON string
  getASTJSON(code) {
    const result = this.parse(code);
    if (result.success) {
      return ASTUtils.toJSON(result.ast);
    } else {
      return JSON.stringify({ error: result.error }, null, 2);
    }
  }

  // Reset the interpreter state
  reset() {
    this.interpreter = new Interpreter();
  }

  // Get the map of global variables
  getGlobals() {
    const globals = {};
    for (const [key, value] of this.interpreter.globals.variables) {
      globals[key] = value;
    }
    return globals;
  }

  // Define a global variable
  setGlobal(name, value) {
    this.interpreter.globals.define(name, value);
  }
}

// Default engine instance
export const engine = new SimpleJSEngine();

// Convenience functions
export function run(code) {
  return engine.run(code);
}

export function tokenize(code) {
  return engine.tokenize(code);
}

export function parse(code) {
  return engine.parse(code);
}

export function printAST(code) {
  return engine.printAST(code);
}

export function getASTJSON(code) {
  return engine.getASTJSON(code);
}

// Re-export all components
export { Lexer, Parser, Interpreter };
export * from './ast.js';
export * from './lexer.js';

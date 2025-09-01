/**
 * 简单 JavaScript 引擎 - 主入口文件
 */

import { Lexer } from './lexer.js';
import { Parser } from './parser.js';
import { Interpreter } from './interpreter.js';
import { ASTUtils } from './ast.js';

export class SimpleJSEngine {
  constructor() {
    this.interpreter = new Interpreter();
  }

  // 执行 JavaScript 代码
  run(code) {
    try {
      // 1. 词法分析
      const lexer = new Lexer(code);
      const tokens = lexer.tokenize();

      // 2. 语法分析
      const parser = new Parser(tokens);
      const ast = parser.parseProgram();

      // 3. 解释执行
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

  // 只进行词法分析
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

  // 只进行语法分析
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

  // 获取 AST 的字符串表示
  printAST(code) {
    const result = this.parse(code);
    if (result.success) {
      return ASTUtils.print(result.ast);
    } else {
      return `Error: ${result.error}`;
    }
  }

  // 获取 AST 的 JSON 表示
  getASTJSON(code) {
    const result = this.parse(code);
    if (result.success) {
      return ASTUtils.toJSON(result.ast);
    } else {
      return JSON.stringify({ error: result.error }, null, 2);
    }
  }

  // 重置解释器状态
  reset() {
    this.interpreter = new Interpreter();
  }

  // 获取全局变量
  getGlobals() {
    const globals = {};
    for (const [key, value] of this.interpreter.globals.variables) {
      globals[key] = value;
    }
    return globals;
  }

  // 设置全局变量
  setGlobal(name, value) {
    this.interpreter.globals.define(name, value);
  }
}

// 创建默认引擎实例
export const engine = new SimpleJSEngine();

// 便捷函数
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

// 导出所有组件
export { Lexer, Parser, Interpreter };
export * from './ast.js';
export * from './lexer.js';

/**
 * 词法分析器和语法分析器测试
 */

import { Lexer, TokenType } from '../src/lexer.js';
import { Parser } from '../src/parser.js';
import { ASTUtils } from '../src/ast.js';

// 测试词法分析器
function testLexer() {
  console.log('🧪 测试词法分析器...\n');

  const testCases = [
    {
      name: '基本表达式',
      code: 'let x = 42 + 3.14;',
      expectedTokens: ['LET', 'IDENTIFIER', 'ASSIGN', 'NUMBER', 'PLUS', 'NUMBER', 'SEMICOLON']
    },
    {
      name: '字符串和注释',
      code: `
        let name = "Hello World"; // 这是注释
        /* 多行注释 */
        let age = 25;
      `,
      expectedTokens: ['LET', 'IDENTIFIER', 'ASSIGN', 'STRING', 'SEMICOLON', 'LET', 'IDENTIFIER', 'ASSIGN', 'NUMBER', 'SEMICOLON']
    },
    {
      name: '函数定义',
      code: 'function add(a, b) { return a + b; }',
      expectedTokens: ['FUNCTION', 'IDENTIFIER', 'LEFT_PAREN', 'IDENTIFIER', 'COMMA', 'IDENTIFIER', 'RIGHT_PAREN', 'LEFT_BRACE', 'RETURN', 'IDENTIFIER', 'PLUS', 'IDENTIFIER', 'SEMICOLON', 'RIGHT_BRACE']
    }
  ];

  testCases.forEach(testCase => {
    console.log(`📝 测试: ${testCase.name}`);
    console.log(`代码: ${testCase.code.trim()}`);

    try {
      const lexer = new Lexer(testCase.code);
      const tokens = lexer.tokenize();

      // 过滤掉换行符和EOF
      const filteredTokens = tokens.filter(token =>
        token.type !== TokenType.NEWLINE && token.type !== TokenType.EOF
      );

      console.log('🔍 生成的 tokens:');
      filteredTokens.forEach(token => {
        console.log(`  ${token.toString()}`);
      });

      // 验证 token 类型
      const actualTypes = filteredTokens.map(token => token.type);
      const matches = actualTypes.length === testCase.expectedTokens.length &&
                     actualTypes.every((type, index) => type === testCase.expectedTokens[index]);

      console.log(`✅ 结果: ${matches ? '通过' : '失败'}`);
      if (!matches) {
        console.log(`期望: ${testCase.expectedTokens.join(', ')}`);
        console.log(`实际: ${actualTypes.join(', ')}`);
      }

    } catch (error) {
      console.log(`❌ 错误: ${error.message}`);
    }

    console.log('');
  });
}

// 测试语法分析器
function testParser() {
  console.log('🧪 测试语法分析器...\n');

  const testCases = [
    {
      name: '变量声明',
      code: 'let x = 42;'
    },
    {
      name: '算术表达式',
      code: 'let result = (10 + 5) * 2 - 3;'
    },
    {
      name: '函数声明',
      code: `
        function greet(name) {
          return "Hello, " + name;
        }
      `
    },
    {
      name: 'if 语句',
      code: `
        if (x > 0) {
          console.log("positive");
        } else {
          console.log("not positive");
        }
      `
    },
    {
      name: '函数调用',
      code: 'let result = add(1, 2);'
    }
  ];

  testCases.forEach(testCase => {
    console.log(`📝 测试: ${testCase.name}`);
    console.log(`代码: ${testCase.code.trim()}`);

    try {
      const lexer = new Lexer(testCase.code);
      const tokens = lexer.tokenize();

      const parser = new Parser(tokens);
      const ast = parser.parseProgram();

      console.log('🌳 生成的 AST:');
      console.log(ASTUtils.print(ast));

      console.log('✅ 解析成功');

    } catch (error) {
      console.log(`❌ 错误: ${error.message}`);
    }

    console.log('');
  });
}

// 运行测试
function runTests() {
  console.log('🚀 开始测试简单 JavaScript 引擎\n');
  console.log('='.repeat(50));

  testLexer();

  console.log('='.repeat(50));

  testParser();

  console.log('='.repeat(50));
  console.log('🎉 测试完成！');
}

// 如果直接运行此文件，则执行测试
if (import.meta.url === `file://${process.argv[1]}`) {
  runTests();
}

export { testLexer, testParser, runTests };

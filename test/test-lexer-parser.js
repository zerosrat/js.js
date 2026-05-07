/**
 * Lexer and Parser tests
 */

import { Lexer, TokenType } from '../src/lexer.js';
import { Parser } from '../src/parser.js';
import { ASTUtils } from '../src/ast.js';

// Test the lexer
function testLexer() {
  console.log('🧪 测试词法分析器...\n');

  const testCases = [
    {
      name: 'Basic expression',
      code: 'let x = 42 + 3.14;',
      expectedTokens: ['LET', 'IDENTIFIER', 'ASSIGN', 'NUMBER', 'PLUS', 'NUMBER', 'SEMICOLON']
    },
    {
      name: 'String and comments',
      code: `
        let name = "Hello World"; // this is a comment
        /* multi-line comment */
        let age = 25;
      `,
      expectedTokens: ['LET', 'IDENTIFIER', 'ASSIGN', 'STRING', 'SEMICOLON', 'LET', 'IDENTIFIER', 'ASSIGN', 'NUMBER', 'SEMICOLON']
    },
    {
      name: 'Function definition',
      code: 'function add(a, b) { return a + b; }',
      expectedTokens: ['FUNCTION', 'IDENTIFIER', 'LEFT_PAREN', 'IDENTIFIER', 'COMMA', 'IDENTIFIER', 'RIGHT_PAREN', 'LEFT_BRACE', 'RETURN', 'IDENTIFIER', 'PLUS', 'IDENTIFIER', 'SEMICOLON', 'RIGHT_BRACE']
    }
  ];

  testCases.forEach(testCase => {
    console.log(`📝 Test: ${testCase.name}`);
    console.log(`Code: ${testCase.code.trim()}`);

    try {
      const lexer = new Lexer(testCase.code);
      const tokens = lexer.tokenize();

      // Filter out newline and EOF tokens
      const filteredTokens = tokens.filter(token =>
        token.type !== TokenType.NEWLINE && token.type !== TokenType.EOF
      );

      console.log('🔍 Generated tokens:');
      filteredTokens.forEach(token => {
        console.log(`  ${token.toString()}`);
      });

      // Verify token types
      const actualTypes = filteredTokens.map(token => token.type);
      const matches = actualTypes.length === testCase.expectedTokens.length &&
                     actualTypes.every((type, index) => type === testCase.expectedTokens[index]);

      console.log(`✅ Result: ${matches ? 'PASS' : 'FAIL'}`);
      if (!matches) {
        console.log(`Expected: ${testCase.expectedTokens.join(', ')}`);
        console.log(`Actual:   ${actualTypes.join(', ')}`);
      }

    } catch (error) {
      console.log(`❌ Error: ${error.message}`);
    }

    console.log('');
  });
}

// Test the parser
function testParser() {
  console.log('🧪 测试语法分析器...\n');

  const testCases = [
    {
      name: 'Variable declaration',
      code: 'let x = 42;'
    },
    {
      name: 'Arithmetic expression',
      code: 'let result = (10 + 5) * 2 - 3;'
    },
    {
      name: 'Function declaration',
      code: `
        function greet(name) {
          return "Hello, " + name;
        }
      `
    },
    {
      name: 'if statement',
      code: `
        if (x > 0) {
          console.log("positive");
        } else {
          console.log("not positive");
        }
      `
    },
    {
      name: 'Function call',
      code: 'let result = add(1, 2);'
    }
  ];

  testCases.forEach(testCase => {
    console.log(`📝 Test: ${testCase.name}`);
    console.log(`Code: ${testCase.code.trim()}`);

    try {
      const lexer = new Lexer(testCase.code);
      const tokens = lexer.tokenize();

      const parser = new Parser(tokens);
      const ast = parser.parseProgram();

      console.log('🌳 Generated AST:');
      console.log(ASTUtils.print(ast));

      console.log('✅ Parse succeeded');

    } catch (error) {
      console.log(`❌ Error: ${error.message}`);
    }

    console.log('');
  });
}

// Run all tests
function runTests() {
  console.log('🚀 开始测试简单 JavaScript 引擎\n');
  console.log('='.repeat(50));

  testLexer();

  console.log('='.repeat(50));

  testParser();

  console.log('='.repeat(50));
  console.log('🎉 All tests complete!');
}

// Run tests when this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runTests();
}

export { testLexer, testParser, runTests };

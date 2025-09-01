/**
 * 语法分析器 - 将 token 流转换为抽象语法树 (AST)
 */

import { TokenType } from './lexer.js';
import * as AST from './ast.js';

export class Parser {
  constructor(tokens) {
    this.tokens = tokens;
    this.current = 0;
  }

  // 获取当前 token
  getCurrentToken() {
    return this.tokens[this.current];
  }

  // 查看下一个 token 但不移动位置
  peekToken(offset = 1) {
    const index = this.current + offset;
    if (index >= this.tokens.length) {
      return this.tokens[this.tokens.length - 1]; // EOF token
    }
    return this.tokens[index];
  }

  // 移动到下一个 token
  advance() {
    if (this.current < this.tokens.length - 1) {
      this.current++;
    }
    return this.getCurrentToken();
  }

  // 检查当前 token 是否匹配指定类型
  match(...types) {
    const currentToken = this.getCurrentToken();
    return types.includes(currentToken.type);
  }

  // 消费指定类型的 token，如果不匹配则抛出错误
  consume(type, message) {
    const token = this.getCurrentToken();
    if (token.type === type) {
      this.advance();
      return token;
    }
    throw new Error(`${message}. Got ${token.type} at ${token.line}:${token.column}`);
  }

  // 跳过换行符
  skipNewlines() {
    while (this.match(TokenType.NEWLINE)) {
      this.advance();
    }
  }

  // 解析程序 (入口点)
  parseProgram() {
    const body = [];

    this.skipNewlines();

    while (!this.match(TokenType.EOF)) {
      if (this.match(TokenType.NEWLINE)) {
        this.advance();
        continue;
      }

      const stmt = this.parseStatement();
      if (stmt) {
        body.push(stmt);
      }

      this.skipNewlines();
    }

    return new AST.Program(body);
  }

  // 解析语句
  parseStatement() {
    this.skipNewlines();

    const token = this.getCurrentToken();

    switch (token.type) {
      case TokenType.VAR:
      case TokenType.LET:
      case TokenType.CONST:
        return this.parseVariableDeclaration();

      case TokenType.FUNCTION:
        return this.parseFunctionDeclaration();

      case TokenType.IF:
        return this.parseIfStatement();

      case TokenType.WHILE:
        return this.parseWhileStatement();

      case TokenType.FOR:
        return this.parseForStatement();

      case TokenType.RETURN:
        return this.parseReturnStatement();

      case TokenType.LEFT_BRACE:
        return this.parseBlockStatement();

      case TokenType.SEMICOLON:
        this.advance();
        return new AST.EmptyStatement();

      default:
        return this.parseExpressionStatement();
    }
  }

  // 解析变量声明
  parseVariableDeclaration() {
    const kindToken = this.getCurrentToken();
    const kind = kindToken.value;
    this.advance(); // 消费 var/let/const

    const declarations = [];

    do {
      const id = this.parseIdentifier();
      let init = null;

      if (this.match(TokenType.ASSIGN)) {
        this.advance(); // 消费 =
        init = this.parseExpression();
      }

      declarations.push(new AST.VariableDeclarator(id, init));

      if (this.match(TokenType.COMMA)) {
        this.advance(); // 消费 ,
      } else {
        break;
      }
    } while (true);

    this.consumeStatementEnd();

    return new AST.VariableDeclaration(declarations, kind);
  }

  // 解析函数声明
  parseFunctionDeclaration() {
    this.consume(TokenType.FUNCTION, 'Expected function keyword');

    const id = this.parseIdentifier();

    this.consume(TokenType.LEFT_PAREN, 'Expected ( after function name');

    const params = [];
    if (!this.match(TokenType.RIGHT_PAREN)) {
      do {
        params.push(this.parseIdentifier());
        if (this.match(TokenType.COMMA)) {
          this.advance();
        } else {
          break;
        }
      } while (true);
    }

    this.consume(TokenType.RIGHT_PAREN, 'Expected ) after parameters');

    const body = this.parseBlockStatement();

    return new AST.FunctionDeclaration(id, params, body);
  }

  // 解析 if 语句
  parseIfStatement() {
    this.consume(TokenType.IF, 'Expected if keyword');
    this.consume(TokenType.LEFT_PAREN, 'Expected ( after if');

    const test = this.parseExpression();

    this.consume(TokenType.RIGHT_PAREN, 'Expected ) after if condition');

    const consequent = this.parseStatement();
    let alternate = null;

    if (this.match(TokenType.ELSE)) {
      this.advance();
      alternate = this.parseStatement();
    }

    return new AST.IfStatement(test, consequent, alternate);
  }

  // 解析 while 语句
  parseWhileStatement() {
    this.consume(TokenType.WHILE, 'Expected while keyword');
    this.consume(TokenType.LEFT_PAREN, 'Expected ( after while');

    const test = this.parseExpression();

    this.consume(TokenType.RIGHT_PAREN, 'Expected ) after while condition');

    const body = this.parseStatement();

    return new AST.WhileStatement(test, body);
  }

  // 解析 for 语句 (简化版)
  parseForStatement() {
    this.consume(TokenType.FOR, 'Expected for keyword');
    this.consume(TokenType.LEFT_PAREN, 'Expected ( after for');

    // 初始化
    let init = null;
    if (!this.match(TokenType.SEMICOLON)) {
      if (this.match(TokenType.VAR, TokenType.LET, TokenType.CONST)) {
        init = this.parseVariableDeclaration();
      } else {
        init = this.parseExpression();
        this.consume(TokenType.SEMICOLON, 'Expected ; after for init');
      }
    } else {
      this.advance(); // 消费 ;
    }

    // 条件
    let test = null;
    if (!this.match(TokenType.SEMICOLON)) {
      test = this.parseExpression();
    }
    this.consume(TokenType.SEMICOLON, 'Expected ; after for test');

    // 更新
    let update = null;
    if (!this.match(TokenType.RIGHT_PAREN)) {
      update = this.parseExpression();
    }

    this.consume(TokenType.RIGHT_PAREN, 'Expected ) after for clauses');

    const body = this.parseStatement();

    return new AST.ForStatement(init, test, update, body);
  }

  // 解析 return 语句
  parseReturnStatement() {
    this.consume(TokenType.RETURN, 'Expected return keyword');

    let argument = null;
    if (!this.match(TokenType.SEMICOLON, TokenType.NEWLINE, TokenType.EOF)) {
      argument = this.parseExpression();
    }

    this.consumeStatementEnd();

    return new AST.ReturnStatement(argument);
  }

  // 解析块语句
  parseBlockStatement() {
    this.consume(TokenType.LEFT_BRACE, 'Expected {');

    const body = [];
    this.skipNewlines();

    while (!this.match(TokenType.RIGHT_BRACE) && !this.match(TokenType.EOF)) {
      if (this.match(TokenType.NEWLINE)) {
        this.advance();
        continue;
      }

      const stmt = this.parseStatement();
      if (stmt) {
        body.push(stmt);
      }

      this.skipNewlines();
    }

    this.consume(TokenType.RIGHT_BRACE, 'Expected }');

    return new AST.BlockStatement(body);
  }

  // 解析表达式语句
  parseExpressionStatement() {
    const expression = this.parseExpression();
    this.consumeStatementEnd();
    return new AST.ExpressionStatement(expression);
  }

  // 解析表达式
  parseExpression() {
    return this.parseAssignmentExpression();
  }

  // 解析赋值表达式
  parseAssignmentExpression() {
    const left = this.parseLogicalOrExpression();

    if (this.match(TokenType.ASSIGN)) {
      const operator = this.getCurrentToken().value;
      this.advance();
      const right = this.parseAssignmentExpression();
      return new AST.AssignmentExpression(operator, left, right);
    }

    return left;
  }

  // 解析逻辑或表达式 (简化版，只支持比较运算)
  parseLogicalOrExpression() {
    return this.parseEqualityExpression();
  }

  // 解析相等性表达式
  parseEqualityExpression() {
    let left = this.parseRelationalExpression();

    while (this.match(TokenType.EQUAL, TokenType.NOT_EQUAL)) {
      const operator = this.getCurrentToken().value;
      this.advance();
      const right = this.parseRelationalExpression();
      left = new AST.BinaryExpression(operator, left, right);
    }

    return left;
  }

  // 解析关系表达式
  parseRelationalExpression() {
    let left = this.parseAdditiveExpression();

    while (this.match(TokenType.LESS_THAN, TokenType.GREATER_THAN, TokenType.LESS_THAN_EQUAL, TokenType.GREATER_THAN_EQUAL)) {
      const operator = this.getCurrentToken().value;
      this.advance();
      const right = this.parseAdditiveExpression();
      left = new AST.BinaryExpression(operator, left, right);
    }

    return left;
  }

  // 解析加法表达式
  parseAdditiveExpression() {
    let left = this.parseMultiplicativeExpression();

    while (this.match(TokenType.PLUS, TokenType.MINUS)) {
      const operator = this.getCurrentToken().value;
      this.advance();
      const right = this.parseMultiplicativeExpression();
      left = new AST.BinaryExpression(operator, left, right);
    }

    return left;
  }

  // 解析乘法表达式
  parseMultiplicativeExpression() {
    let left = this.parseUnaryExpression();

    while (this.match(TokenType.MULTIPLY, TokenType.DIVIDE, TokenType.MODULO)) {
      const operator = this.getCurrentToken().value;
      this.advance();
      const right = this.parseUnaryExpression();
      left = new AST.BinaryExpression(operator, left, right);
    }

    return left;
  }

  // 解析一元表达式
  parseUnaryExpression() {
    if (this.match(TokenType.MINUS, TokenType.PLUS)) {
      const operator = this.getCurrentToken().value;
      this.advance();
      const argument = this.parseUnaryExpression();
      return new AST.UnaryExpression(operator, argument);
    }

    return this.parsePostfixExpression();
  }

  // 解析后缀表达式 (函数调用、成员访问等)
  parsePostfixExpression() {
    let left = this.parsePrimaryExpression();

    while (true) {
      if (this.match(TokenType.LEFT_PAREN)) {
        // 函数调用
        this.advance();
        const args = [];

        if (!this.match(TokenType.RIGHT_PAREN)) {
          do {
            args.push(this.parseExpression());
            if (this.match(TokenType.COMMA)) {
              this.advance();
            } else {
              break;
            }
          } while (true);
        }

        this.consume(TokenType.RIGHT_PAREN, 'Expected ) after arguments');
        left = new AST.CallExpression(left, args);

      } else if (this.match(TokenType.DOT)) {
        // 成员访问 obj.prop
        this.advance();
        const property = this.parseIdentifier();
        left = new AST.MemberExpression(left, property, false);

      } else if (this.match(TokenType.LEFT_BRACKET)) {
        // 计算成员访问 obj[prop]
        this.advance();
        const property = this.parseExpression();
        this.consume(TokenType.RIGHT_BRACKET, 'Expected ] after computed member');
        left = new AST.MemberExpression(left, property, true);

      } else {
        break;
      }
    }

    return left;
  }

  // 解析基本表达式
  parsePrimaryExpression() {
    const token = this.getCurrentToken();

    switch (token.type) {
      case TokenType.NUMBER:
        this.advance();
        return new AST.Literal(token.value);

      case TokenType.STRING:
        this.advance();
        return new AST.Literal(token.value);

      case TokenType.BOOLEAN:
        this.advance();
        return new AST.Literal(token.value);

      case TokenType.NULL:
        this.advance();
        return new AST.Literal(null);

      case TokenType.UNDEFINED:
        this.advance();
        return new AST.Literal(undefined);

      case TokenType.IDENTIFIER:
        return this.parseIdentifier();

      case TokenType.LEFT_PAREN:
        this.advance();
        const expression = this.parseExpression();
        this.consume(TokenType.RIGHT_PAREN, 'Expected ) after expression');
        return expression;

      case TokenType.LEFT_BRACKET:
        return this.parseArrayExpression();

      case TokenType.LEFT_BRACE:
        return this.parseObjectExpression();

      case TokenType.FUNCTION:
        return this.parseFunctionExpression();

      default:
        throw new Error(`Unexpected token: ${token.type} at ${token.line}:${token.column}`);
    }
  }

  // 解析标识符
  parseIdentifier() {
    const token = this.consume(TokenType.IDENTIFIER, 'Expected identifier');
    return new AST.Identifier(token.value);
  }

  // 解析数组表达式
  parseArrayExpression() {
    this.consume(TokenType.LEFT_BRACKET, 'Expected [');

    const elements = [];

    if (!this.match(TokenType.RIGHT_BRACKET)) {
      do {
        if (this.match(TokenType.COMMA)) {
          // 空元素
          elements.push(null);
        } else {
          elements.push(this.parseExpression());
        }

        if (this.match(TokenType.COMMA)) {
          this.advance();
        } else {
          break;
        }
      } while (!this.match(TokenType.RIGHT_BRACKET));
    }

    this.consume(TokenType.RIGHT_BRACKET, 'Expected ]');

    return new AST.ArrayExpression(elements);
  }

  // 解析对象表达式
  parseObjectExpression() {
    this.consume(TokenType.LEFT_BRACE, 'Expected {');

    const properties = [];

    this.skipNewlines();

    if (!this.match(TokenType.RIGHT_BRACE)) {
      do {
        this.skipNewlines();

        // 属性名
        let key;
        if (this.match(TokenType.IDENTIFIER)) {
          key = this.parseIdentifier();
        } else if (this.match(TokenType.STRING)) {
          const token = this.getCurrentToken();
          this.advance();
          key = new AST.Literal(token.value);
        } else {
          throw new Error('Expected property name');
        }

        this.consume(TokenType.COLON, 'Expected : after property name');

        const value = this.parseExpression();

        properties.push(new AST.Property(key, value));

        this.skipNewlines();

        if (this.match(TokenType.COMMA)) {
          this.advance();
        } else {
          break;
        }
      } while (!this.match(TokenType.RIGHT_BRACE));
    }

    this.skipNewlines();
    this.consume(TokenType.RIGHT_BRACE, 'Expected }');

    return new AST.ObjectExpression(properties);
  }

  // 解析函数表达式
  parseFunctionExpression() {
    this.consume(TokenType.FUNCTION, 'Expected function keyword');

    // 函数名是可选的
    let id = null;
    if (this.match(TokenType.IDENTIFIER)) {
      id = this.parseIdentifier();
    }

    this.consume(TokenType.LEFT_PAREN, 'Expected ( after function');

    const params = [];
    if (!this.match(TokenType.RIGHT_PAREN)) {
      do {
        params.push(this.parseIdentifier());
        if (this.match(TokenType.COMMA)) {
          this.advance();
        } else {
          break;
        }
      } while (true);
    }

    this.consume(TokenType.RIGHT_PAREN, 'Expected ) after parameters');

    const body = this.parseBlockStatement();

    return new AST.FunctionExpression(id, params, body);
  }

  // 消费语句结束符 (分号或换行)
  consumeStatementEnd() {
    if (this.match(TokenType.SEMICOLON)) {
      this.advance();
    } else if (this.match(TokenType.NEWLINE, TokenType.EOF)) {
      // 自动分号插入
      return;
    } else {
      // 在某些情况下可以省略分号
      const token = this.getCurrentToken();
      if (token.line > this.tokens[this.current - 1]?.line) {
        return; // 换行了，可以省略分号
      }
    }
  }
}

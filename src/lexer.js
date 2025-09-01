/**
 * 词法分析器 - 将源代码转换为 token 流
 */

// Token 类型定义
export const TokenType = {
  // 字面量
  NUMBER: 'NUMBER',
  STRING: 'STRING',
  BOOLEAN: 'BOOLEAN',
  NULL: 'NULL',
  UNDEFINED: 'UNDEFINED',

  // 标识符和关键字
  IDENTIFIER: 'IDENTIFIER',
  VAR: 'VAR',
  LET: 'LET',
  CONST: 'CONST',
  FUNCTION: 'FUNCTION',
  RETURN: 'RETURN',
  IF: 'IF',
  ELSE: 'ELSE',
  FOR: 'FOR',
  WHILE: 'WHILE',

  // 运算符
  PLUS: 'PLUS',           // +
  MINUS: 'MINUS',         // -
  MULTIPLY: 'MULTIPLY',   // *
  DIVIDE: 'DIVIDE',       // /
  MODULO: 'MODULO',       // %
  ASSIGN: 'ASSIGN',       // =
  EQUAL: 'EQUAL',         // ==
  NOT_EQUAL: 'NOT_EQUAL', // !=
  LESS_THAN: 'LESS_THAN', // <
  GREATER_THAN: 'GREATER_THAN', // >
  LESS_THAN_EQUAL: 'LESS_THAN_EQUAL', // <=
  GREATER_THAN_EQUAL: 'GREATER_THAN_EQUAL', // >=

  // 分隔符
  SEMICOLON: 'SEMICOLON', // ;
  COMMA: 'COMMA',         // ,
  DOT: 'DOT',             // .
  COLON: 'COLON',         // :

  // 括号
  LEFT_PAREN: 'LEFT_PAREN',     // (
  RIGHT_PAREN: 'RIGHT_PAREN',   // )
  LEFT_BRACE: 'LEFT_BRACE',     // {
  RIGHT_BRACE: 'RIGHT_BRACE',   // }
  LEFT_BRACKET: 'LEFT_BRACKET', // [
  RIGHT_BRACKET: 'RIGHT_BRACKET', // ]

  // 特殊
  EOF: 'EOF',
  NEWLINE: 'NEWLINE'
};

// Token 类
export class Token {
  constructor(type, value, line = 1, column = 1) {
    this.type = type;
    this.value = value;
    this.line = line;
    this.column = column;
  }

  toString() {
    return `Token(${this.type}, ${this.value}, ${this.line}:${this.column})`;
  }
}

// 词法分析器类
export class Lexer {
  constructor(input) {
    this.input = input;
    this.position = 0;
    this.line = 1;
    this.column = 1;
    this.current_char = this.input[this.position];

    // 关键字映射
    this.keywords = {
      'var': TokenType.VAR,
      'let': TokenType.LET,
      'const': TokenType.CONST,
      'function': TokenType.FUNCTION,
      'return': TokenType.RETURN,
      'if': TokenType.IF,
      'else': TokenType.ELSE,
      'for': TokenType.FOR,
      'while': TokenType.WHILE,
      'true': TokenType.BOOLEAN,
      'false': TokenType.BOOLEAN,
      'null': TokenType.NULL,
      'undefined': TokenType.UNDEFINED
    };
  }

  // 移动到下一个字符
  advance() {
    if (this.current_char === '\n') {
      this.line++;
      this.column = 1;
    } else {
      this.column++;
    }

    this.position++;
    if (this.position >= this.input.length) {
      this.current_char = null;
    } else {
      this.current_char = this.input[this.position];
    }
  }

  // 跳过空白字符
  skipWhitespace() {
    while (this.current_char && /\s/.test(this.current_char) && this.current_char !== '\n') {
      this.advance();
    }
  }

  // 跳过注释
  skipComment() {
    if (this.current_char === '/' && this.peek() === '/') {
      // 单行注释
      while (this.current_char && this.current_char !== '\n') {
        this.advance();
      }
    } else if (this.current_char === '/' && this.peek() === '*') {
      // 多行注释
      this.advance(); // skip /
      this.advance(); // skip *
      while (this.current_char) {
        if (this.current_char === '*' && this.peek() === '/') {
          this.advance(); // skip *
          this.advance(); // skip /
          break;
        }
        this.advance();
      }
    }
  }

  // 查看下一个字符但不移动位置
  peek() {
    const peek_pos = this.position + 1;
    if (peek_pos >= this.input.length) {
      return null;
    }
    return this.input[peek_pos];
  }

  // 读取数字
  readNumber() {
    let result = '';
    let hasDot = false;

    while (this.current_char && (/\d/.test(this.current_char) || this.current_char === '.')) {
      if (this.current_char === '.') {
        if (hasDot) break; // 第二个点，停止
        hasDot = true;
      }
      result += this.current_char;
      this.advance();
    }

    return hasDot ? parseFloat(result) : parseInt(result);
  }

  // 读取字符串
  readString(quote) {
    let result = '';
    this.advance(); // 跳过开始的引号

    while (this.current_char && this.current_char !== quote) {
      if (this.current_char === '\\') {
        this.advance();
        // 处理转义字符
        switch (this.current_char) {
          case 'n': result += '\n'; break;
          case 't': result += '\t'; break;
          case 'r': result += '\r'; break;
          case '\\': result += '\\'; break;
          case '"': result += '"'; break;
          case "'": result += "'"; break;
          default: result += this.current_char;
        }
      } else {
        result += this.current_char;
      }
      this.advance();
    }

    if (this.current_char === quote) {
      this.advance(); // 跳过结束的引号
    }

    return result;
  }

  // 读取标识符
  readIdentifier() {
    let result = '';

    while (this.current_char && (/[a-zA-Z_$]/.test(this.current_char) ||
           (result.length > 0 && /\d/.test(this.current_char)))) {
      result += this.current_char;
      this.advance();
    }

    return result;
  }

  // 获取下一个 token
  getNextToken() {
    while (this.current_char) {
      const line = this.line;
      const column = this.column;

      // 跳过空白字符
      if (/\s/.test(this.current_char) && this.current_char !== '\n') {
        this.skipWhitespace();
        continue;
      }

      // 换行符
      if (this.current_char === '\n') {
        this.advance();
        return new Token(TokenType.NEWLINE, '\n', line, column);
      }

      // 注释
      if (this.current_char === '/' && (this.peek() === '/' || this.peek() === '*')) {
        this.skipComment();
        continue;
      }

      // 数字
      if (/\d/.test(this.current_char)) {
        return new Token(TokenType.NUMBER, this.readNumber(), line, column);
      }

      // 字符串
      if (this.current_char === '"' || this.current_char === "'") {
        const quote = this.current_char;
        return new Token(TokenType.STRING, this.readString(quote), line, column);
      }

      // 标识符和关键字
      if (/[a-zA-Z_$]/.test(this.current_char)) {
        const identifier = this.readIdentifier();
        const tokenType = this.keywords[identifier] || TokenType.IDENTIFIER;
        const value = tokenType === TokenType.BOOLEAN ? (identifier === 'true') : identifier;
        return new Token(tokenType, value, line, column);
      }

      // 双字符运算符
      if (this.current_char === '=' && this.peek() === '=') {
        this.advance();
        this.advance();
        return new Token(TokenType.EQUAL, '==', line, column);
      }

      if (this.current_char === '!' && this.peek() === '=') {
        this.advance();
        this.advance();
        return new Token(TokenType.NOT_EQUAL, '!=', line, column);
      }

      if (this.current_char === '<' && this.peek() === '=') {
        this.advance();
        this.advance();
        return new Token(TokenType.LESS_THAN_EQUAL, '<=', line, column);
      }

      if (this.current_char === '>' && this.peek() === '=') {
        this.advance();
        this.advance();
        return new Token(TokenType.GREATER_THAN_EQUAL, '>=', line, column);
      }

      // 单字符 token
      const char = this.current_char;
      this.advance();

      switch (char) {
        case '+': return new Token(TokenType.PLUS, '+', line, column);
        case '-': return new Token(TokenType.MINUS, '-', line, column);
        case '*': return new Token(TokenType.MULTIPLY, '*', line, column);
        case '/': return new Token(TokenType.DIVIDE, '/', line, column);
        case '%': return new Token(TokenType.MODULO, '%', line, column);
        case '=': return new Token(TokenType.ASSIGN, '=', line, column);
        case '<': return new Token(TokenType.LESS_THAN, '<', line, column);
        case '>': return new Token(TokenType.GREATER_THAN, '>', line, column);
        case ';': return new Token(TokenType.SEMICOLON, ';', line, column);
        case ',': return new Token(TokenType.COMMA, ',', line, column);
        case '.': return new Token(TokenType.DOT, '.', line, column);
        case ':': return new Token(TokenType.COLON, ':', line, column);
        case '(': return new Token(TokenType.LEFT_PAREN, '(', line, column);
        case ')': return new Token(TokenType.RIGHT_PAREN, ')', line, column);
        case '{': return new Token(TokenType.LEFT_BRACE, '{', line, column);
        case '}': return new Token(TokenType.RIGHT_BRACE, '}', line, column);
        case '[': return new Token(TokenType.LEFT_BRACKET, '[', line, column);
        case ']': return new Token(TokenType.RIGHT_BRACKET, ']', line, column);
        default:
          throw new Error(`Unexpected character: ${char} at ${line}:${column}`);
      }
    }

    return new Token(TokenType.EOF, null, this.line, this.column);
  }

  // 获取所有 tokens
  tokenize() {
    const tokens = [];
    let token = this.getNextToken();

    while (token.type !== TokenType.EOF) {
      tokens.push(token);
      token = this.getNextToken();
    }

    tokens.push(token); // 添加 EOF token
    return tokens;
  }
}

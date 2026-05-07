/**
 * Lexer - Converts source code into a token stream
 */

// Token type definitions
export const TokenType = {
  // Literals
  NUMBER: 'NUMBER',
  STRING: 'STRING',
  BOOLEAN: 'BOOLEAN',
  NULL: 'NULL',
  UNDEFINED: 'UNDEFINED',

  // Identifiers and keywords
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

  // Operators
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

  // Delimiters
  SEMICOLON: 'SEMICOLON', // ;
  COMMA: 'COMMA',         // ,
  DOT: 'DOT',             // .
  COLON: 'COLON',         // :

  // Brackets
  LEFT_PAREN: 'LEFT_PAREN',     // (
  RIGHT_PAREN: 'RIGHT_PAREN',   // )
  LEFT_BRACE: 'LEFT_BRACE',     // {
  RIGHT_BRACE: 'RIGHT_BRACE',   // }
  LEFT_BRACKET: 'LEFT_BRACKET', // [
  RIGHT_BRACKET: 'RIGHT_BRACKET', // ]

  // Special
  EOF: 'EOF',
  NEWLINE: 'NEWLINE'
};

// Token class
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

// Lexer class
export class Lexer {
  constructor(input) {
    this.input = input;
    this.position = 0;
    this.line = 1;
    this.column = 1;
    this.current_char = this.input[this.position];

    // Keyword map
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

  // Advance to the next character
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

  // Skip whitespace characters
  skipWhitespace() {
    while (this.current_char && /\s/.test(this.current_char) && this.current_char !== '\n') {
      this.advance();
    }
  }

  // Skip comments
  skipComment() {
    if (this.current_char === '/' && this.peek() === '/') {
      // Single-line comment
      while (this.current_char && this.current_char !== '\n') {
        this.advance();
      }
    } else if (this.current_char === '/' && this.peek() === '*') {
      // Multi-line comment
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

  // Peek at the next character without advancing
  peek() {
    const peek_pos = this.position + 1;
    if (peek_pos >= this.input.length) {
      return null;
    }
    return this.input[peek_pos];
  }

  // Read a number
  readNumber() {
    let result = '';
    let hasDot = false;

    while (this.current_char && (/\d/.test(this.current_char) || this.current_char === '.')) {
      if (this.current_char === '.') {
        if (hasDot) break; // Second dot, stop
        hasDot = true;
      }
      result += this.current_char;
      this.advance();
    }

    return hasDot ? parseFloat(result) : parseInt(result);
  }

  // Read a string
  readString(quote) {
    let result = '';
    this.advance(); // Skip opening quote

    while (this.current_char && this.current_char !== quote) {
      if (this.current_char === '\\') {
        this.advance();
        // Handle escape characters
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
      this.advance(); // Skip closing quote
    }

    return result;
  }

  // Read an identifier
  readIdentifier() {
    let result = '';

    while (this.current_char && (/[a-zA-Z_$]/.test(this.current_char) ||
           (result.length > 0 && /\d/.test(this.current_char)))) {
      result += this.current_char;
      this.advance();
    }

    return result;
  }

  // Get the next token
  getNextToken() {
    while (this.current_char) {
      const line = this.line;
      const column = this.column;

      // Skip whitespace characters
      if (/\s/.test(this.current_char) && this.current_char !== '\n') {
        this.skipWhitespace();
        continue;
      }

      // Newline
      if (this.current_char === '\n') {
        this.advance();
        return new Token(TokenType.NEWLINE, '\n', line, column);
      }

      // Comment
      if (this.current_char === '/' && (this.peek() === '/' || this.peek() === '*')) {
        this.skipComment();
        continue;
      }

      // Number
      if (/\d/.test(this.current_char)) {
        return new Token(TokenType.NUMBER, this.readNumber(), line, column);
      }

      // String
      if (this.current_char === '"' || this.current_char === "'") {
        const quote = this.current_char;
        return new Token(TokenType.STRING, this.readString(quote), line, column);
      }

      // Identifiers and keywords
      if (/[a-zA-Z_$]/.test(this.current_char)) {
        const identifier = this.readIdentifier();
        const tokenType = this.keywords[identifier] || TokenType.IDENTIFIER;
        const value = tokenType === TokenType.BOOLEAN ? (identifier === 'true') : identifier;
        return new Token(tokenType, value, line, column);
      }

      // Two-character operators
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

      // Single-character tokens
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

  // Get all tokens
  tokenize() {
    const tokens = [];
    let token = this.getNextToken();

    while (token.type !== TokenType.EOF) {
      tokens.push(token);
      token = this.getNextToken();
    }

    tokens.push(token); // Append EOF token
    return tokens;
  }
}

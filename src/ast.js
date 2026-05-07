/**
 * Abstract Syntax Tree (AST) node definitions
 */

// Base AST node class
export class ASTNode {
  constructor(type) {
    this.type = type;
  }

  toString() {
    return `${this.type}Node`;
  }
}

// Program node - root of the AST
export class Program extends ASTNode {
  constructor(body = []) {
    super('Program');
    this.body = body; // list of statements
  }
}

// Literal node
export class Literal extends ASTNode {
  constructor(value, raw = null) {
    super('Literal');
    this.value = value;
    this.raw = raw || String(value);
  }
}

// Identifier node
export class Identifier extends ASTNode {
  constructor(name) {
    super('Identifier');
    this.name = name;
  }
}

// Binary expression node
export class BinaryExpression extends ASTNode {
  constructor(operator, left, right) {
    super('BinaryExpression');
    this.operator = operator; // +, -, *, /, ==, !=, <, >, etc.
    this.left = left;
    this.right = right;
  }
}

// Unary expression node
export class UnaryExpression extends ASTNode {
  constructor(operator, argument, prefix = true) {
    super('UnaryExpression');
    this.operator = operator; // -, +, !, etc.
    this.argument = argument;
    this.prefix = prefix;
  }
}

// Assignment expression node
export class AssignmentExpression extends ASTNode {
  constructor(operator, left, right) {
    super('AssignmentExpression');
    this.operator = operator; // =, +=, -=, etc.
    this.left = left;
    this.right = right;
  }
}

// Call expression node
export class CallExpression extends ASTNode {
  constructor(callee, args = []) {
    super('CallExpression');
    this.callee = callee; // function being called
    this.arguments = args; // argument list
  }
}

// Member expression node (property access)
export class MemberExpression extends ASTNode {
  constructor(object, property, computed = false) {
    super('MemberExpression');
    this.object = object;
    this.property = property;
    this.computed = computed; // true: obj[prop]  false: obj.prop
  }
}

// Variable declaration node
export class VariableDeclaration extends ASTNode {
  constructor(declarations, kind = 'var') {
    super('VariableDeclaration');
    this.declarations = declarations; // array of VariableDeclarator
    this.kind = kind; // 'var', 'let', 'const'
  }
}

// Variable declarator node
export class VariableDeclarator extends ASTNode {
  constructor(id, init = null) {
    super('VariableDeclarator');
    this.id = id; // variable name (Identifier)
    this.init = init; // initializer expression
  }
}

// Function declaration node
export class FunctionDeclaration extends ASTNode {
  constructor(id, params = [], body) {
    super('FunctionDeclaration');
    this.id = id; // function name (Identifier)
    this.params = params; // parameter list (array of Identifier)
    this.body = body; // function body (BlockStatement)
  }
}

// Function expression node
export class FunctionExpression extends ASTNode {
  constructor(id, params = [], body) {
    super('FunctionExpression');
    this.id = id; // function name (Identifier or null)
    this.params = params; // parameter list
    this.body = body; // function body
  }
}

// Block statement node
export class BlockStatement extends ASTNode {
  constructor(body = []) {
    super('BlockStatement');
    this.body = body; // list of statements
  }
}

// Expression statement node
export class ExpressionStatement extends ASTNode {
  constructor(expression) {
    super('ExpressionStatement');
    this.expression = expression;
  }
}

// Return statement node
export class ReturnStatement extends ASTNode {
  constructor(argument = null) {
    super('ReturnStatement');
    this.argument = argument; // return value expression
  }
}

// If statement node
export class IfStatement extends ASTNode {
  constructor(test, consequent, alternate = null) {
    super('IfStatement');
    this.test = test; // condition expression
    this.consequent = consequent; // if branch
    this.alternate = alternate; // else branch
  }
}

// While statement node
export class WhileStatement extends ASTNode {
  constructor(test, body) {
    super('WhileStatement');
    this.test = test; // condition expression
    this.body = body; // loop body
  }
}

// For statement node
export class ForStatement extends ASTNode {
  constructor(init, test, update, body) {
    super('ForStatement');
    this.init = init; // initializer expression
    this.test = test; // condition expression
    this.update = update; // update expression
    this.body = body; // loop body
  }
}

// Array expression node
export class ArrayExpression extends ASTNode {
  constructor(elements = []) {
    super('ArrayExpression');
    this.elements = elements; // array element list
  }
}

// Object expression node
export class ObjectExpression extends ASTNode {
  constructor(properties = []) {
    super('ObjectExpression');
    this.properties = properties; // property list
  }
}

// Object property node
export class Property extends ASTNode {
  constructor(key, value, kind = 'init') {
    super('Property');
    this.key = key; // property key
    this.value = value; // property value
    this.kind = kind; // 'init', 'get', 'set'
  }
}

// Empty statement node
export class EmptyStatement extends ASTNode {
  constructor() {
    super('EmptyStatement');
  }
}

// AST utility functions
export class ASTUtils {
  // Depth-first traversal of the AST
  static traverse(node, visitor) {
    if (!node) return;

    // Visit current node
    if (visitor.enter) {
      visitor.enter(node);
    }

    // Recursively visit child nodes
    for (const key in node) {
      if (key === 'type') continue;

      const child = node[key];
      if (Array.isArray(child)) {
        child.forEach(item => {
          if (item && typeof item === 'object' && item.type) {
            ASTUtils.traverse(item, visitor);
          }
        });
      } else if (child && typeof child === 'object' && child.type) {
        ASTUtils.traverse(child, visitor);
      }
    }

    // Leave current node
    if (visitor.exit) {
      visitor.exit(node);
    }
  }

  // Serialize the AST to a JSON string
  static toJSON(node, indent = 2) {
    return JSON.stringify(node, null, indent);
  }

  // Simple AST pretty-printer
  static print(node, indent = 0) {
    if (!node) return '';

    const spaces = '  '.repeat(indent);
    let result = `${spaces}${node.type}`;

    if (node.type === 'Literal') {
      result += `: ${JSON.stringify(node.value)}`;
    } else if (node.type === 'Identifier') {
      result += `: ${node.name}`;
    } else if (node.type === 'BinaryExpression') {
      result += `: ${node.operator}`;
    }

    result += '\n';

    // Recursively print child nodes
    for (const key in node) {
      if (key === 'type') continue;

      const child = node[key];
      if (Array.isArray(child)) {
        if (child.length > 0) {
          result += `${spaces}  ${key}:\n`;
          child.forEach(item => {
            if (item && typeof item === 'object' && item.type) {
              result += ASTUtils.print(item, indent + 2);
            }
          });
        }
      } else if (child && typeof child === 'object' && child.type) {
        result += `${spaces}  ${key}:\n`;
        result += ASTUtils.print(child, indent + 2);
      }
    }

    return result;
  }
}

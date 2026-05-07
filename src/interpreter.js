/**
 * Interpreter - Evaluates an Abstract Syntax Tree (AST)
 */

// Environment class - stores variables and functions
export class Environment {
  constructor(parent = null) {
    this.parent = parent;
    this.variables = new Map();
  }

  // Define a variable
  define(name, value) {
    this.variables.set(name, value);
  }

  // Look up a variable
  get(name) {
    if (this.variables.has(name)) {
      return this.variables.get(name);
    }

    if (this.parent) {
      return this.parent.get(name);
    }

    throw new Error(`Undefined variable: ${name}`);
  }

  // Update a variable
  set(name, value) {
    if (this.variables.has(name)) {
      this.variables.set(name, value);
      return;
    }

    if (this.parent) {
      this.parent.set(name, value);
      return;
    }

    throw new Error(`Undefined variable: ${name}`);
  }

  // Check whether a variable exists
  has(name) {
    return this.variables.has(name) || (this.parent && this.parent.has(name));
  }
}

// Function object
export class JSFunction {
  constructor(declaration, closure) {
    this.declaration = declaration;
    this.closure = closure; // closure environment
  }

  call(interpreter, args) {
    // Create a new execution environment for this call
    const environment = new Environment(this.closure);

    // Bind parameters
    for (let i = 0; i < this.declaration.params.length; i++) {
      const param = this.declaration.params[i];
      const value = i < args.length ? args[i] : undefined;
      environment.define(param.name, value);
    }

    try {
      interpreter.executeBlock(this.declaration.body.body, environment);
    } catch (returnValue) {
      if (returnValue instanceof ReturnException) {
        return returnValue.value;
      }
      throw returnValue;
    }

    return undefined;
  }

  toString() {
    return `<function ${this.declaration.id ? this.declaration.id.name : 'anonymous'}>`;
  }
}

// Return exception - used to implement the return statement
export class ReturnException extends Error {
  constructor(value) {
    super();
    this.value = value;
  }
}

// Interpreter class
export class Interpreter {
  constructor() {
    this.globals = new Environment();
    this.environment = this.globals;

    // Register built-in functions
    this.defineBuiltins();
  }

  // Define built-in functions
  defineBuiltins() {
    // console.log implementation
    const consoleObj = {
      log: (...args) => {
        console.log(...args.map(arg => this.stringify(arg)));
        return undefined;
      }
    };
    // Note: we define a console object here for convenience,
    // but real JS engines (e.g. V8, JSC) do not expose console in the global object -
    // it is provided by the host environment (browser or Node.js).
    this.globals.define('console', consoleObj);

    // Other built-in functions
    this.globals.define('typeof', (value) => {
      if (value === null) return 'object';
      if (Array.isArray(value)) return 'object';
      return typeof value;
    });

    this.globals.define('parseInt', (str, radix = 10) => {
      return parseInt(str, radix);
    });

    this.globals.define('parseFloat', (str) => {
      return parseFloat(str);
    });
  }

  // Convert a value to its string representation
  stringify(value) {
    if (value === null) return 'null';
    if (value === undefined) return 'undefined';
    if (typeof value === 'string') return value;
    if (typeof value === 'boolean') return value.toString();
    if (typeof value === 'number') return value.toString();
    if (Array.isArray(value)) {
      return '[' + value.map(item => this.stringify(item)).join(', ') + ']';
    }
    if (typeof value === 'object') {
      const pairs = [];
      for (const [key, val] of Object.entries(value)) {
        pairs.push(`${key}: ${this.stringify(val)}`);
      }
      return '{' + pairs.join(', ') + '}';
    }
    if (value instanceof JSFunction) {
      return value.toString();
    }
    return String(value);
  }

  // Interpret the program
  interpret(ast) {
    try {
      return this.evaluate(ast);
    } catch (error) {
      if (error instanceof ReturnException) {
        return error.value;
      }
      throw error;
    }
  }

  // Evaluate an AST node
  evaluate(node) {
    if (!node) return undefined;

    switch (node.type) {
      case 'Program':
        return this.evaluateProgram(node);

      case 'Literal':
        return node.value;

      case 'Identifier':
        return this.environment.get(node.name);

      case 'BinaryExpression':
        return this.evaluateBinaryExpression(node);

      case 'UnaryExpression':
        return this.evaluateUnaryExpression(node);

      case 'AssignmentExpression':
        return this.evaluateAssignmentExpression(node);

      case 'CallExpression':
        return this.evaluateCallExpression(node);

      case 'MemberExpression':
        return this.evaluateMemberExpression(node);

      case 'ArrayExpression':
        return this.evaluateArrayExpression(node);

      case 'ObjectExpression':
        return this.evaluateObjectExpression(node);

      case 'VariableDeclaration':
        return this.evaluateVariableDeclaration(node);

      case 'FunctionDeclaration':
        return this.evaluateFunctionDeclaration(node);

      case 'FunctionExpression':
        return this.evaluateFunctionExpression(node);

      case 'BlockStatement':
        return this.evaluateBlockStatement(node);

      case 'ExpressionStatement':
        return this.evaluate(node.expression);

      case 'ReturnStatement':
        return this.evaluateReturnStatement(node);

      case 'IfStatement':
        return this.evaluateIfStatement(node);

      case 'WhileStatement':
        return this.evaluateWhileStatement(node);

      case 'ForStatement':
        return this.evaluateForStatement(node);

      case 'EmptyStatement':
        return undefined;

      default:
        throw new Error(`Unknown AST node type: ${node.type}`);
    }
  }

  // Evaluate a Program node
  evaluateProgram(node) {
    let result = undefined;
    for (const statement of node.body) {
      result = this.evaluate(statement);
    }
    return result;
  }

  // Evaluate a BinaryExpression node
  evaluateBinaryExpression(node) {
    const left = this.evaluate(node.left);
    const right = this.evaluate(node.right);

    switch (node.operator) {
      case '+':
        return left + right;
      case '-':
        return left - right;
      case '*':
        return left * right;
      case '/':
        return left / right;
      case '%':
        return left % right;
      case '==':
        return left == right;
      case '!=':
        return left != right;
      case '<':
        return left < right;
      case '>':
        return left > right;
      case '<=':
        return left <= right;
      case '>=':
        return left >= right;
      default:
        throw new Error(`Unknown binary operator: ${node.operator}`);
    }
  }

  // Evaluate a UnaryExpression node
  evaluateUnaryExpression(node) {
    const argument = this.evaluate(node.argument);

    switch (node.operator) {
      case '-':
        return -argument;
      case '+':
        return +argument;
      case '!':
        return !argument;
      default:
        throw new Error(`Unknown unary operator: ${node.operator}`);
    }
  }

  // Evaluate an AssignmentExpression node
  evaluateAssignmentExpression(node) {
    const value = this.evaluate(node.right);

    if (node.left.type === 'Identifier') {
      this.environment.set(node.left.name, value);
    } else {
      throw new Error('Invalid assignment target');
    }

    return value;
  }

  // Evaluate a CallExpression node
  evaluateCallExpression(node) {
    const callee = this.evaluate(node.callee);
    const args = node.arguments.map(arg => this.evaluate(arg));

    if (typeof callee === 'function') {
      // Native/built-in function
      return callee(...args);
    } else if (callee instanceof JSFunction) {
      // User-defined function
      return callee.call(this, args);
    } else {
      throw new Error(`${this.stringify(callee)} is not a function`);
    }
  }

  // Evaluate a MemberExpression node
  evaluateMemberExpression(node) {
    const object = this.evaluate(node.object);

    if (object === null || object === undefined) {
      throw new Error(`Cannot read property of ${object}`);
    }

    let property;
    if (node.computed) {
      // obj[prop]
      property = this.evaluate(node.property);
    } else {
      // obj.prop
      property = node.property.name;
    }

    return object[property];
  }

  // Evaluate an ArrayExpression node
  evaluateArrayExpression(node) {
    return node.elements.map(element =>
      element ? this.evaluate(element) : undefined
    );
  }

  // Evaluate an ObjectExpression node
  evaluateObjectExpression(node) {
    const object = {};

    for (const property of node.properties) {
      let key;
      if (property.key.type === 'Identifier') {
        key = property.key.name;
      } else if (property.key.type === 'Literal') {
        key = property.key.value;
      } else {
        key = this.evaluate(property.key);
      }

      const value = this.evaluate(property.value);
      object[key] = value;
    }

    return object;
  }

  // Evaluate a VariableDeclaration node
  evaluateVariableDeclaration(node) {
    for (const declarator of node.declarations) {
      const value = declarator.init ? this.evaluate(declarator.init) : undefined;
      this.environment.define(declarator.id.name, value);
    }
    return undefined;
  }

  // Evaluate a FunctionDeclaration node
  evaluateFunctionDeclaration(node) {
    const func = new JSFunction(node, this.environment);
    this.environment.define(node.id.name, func);
    return undefined;
  }

  // Evaluate a FunctionExpression node
  evaluateFunctionExpression(node) {
    return new JSFunction(node, this.environment);
  }

  // Evaluate a BlockStatement node
  evaluateBlockStatement(node) {
    return this.executeBlock(node.body, new Environment(this.environment));
  }

  // Execute a block of statements in a given environment
  executeBlock(statements, environment) {
    const previous = this.environment;

    try {
      this.environment = environment;

      let result = undefined;
      for (const statement of statements) {
        result = this.evaluate(statement);
      }

      return result;
    } finally {
      this.environment = previous;
    }
  }

  // Evaluate a ReturnStatement node
  evaluateReturnStatement(node) {
    const value = node.argument ? this.evaluate(node.argument) : undefined;
    throw new ReturnException(value);
  }

  // Evaluate an IfStatement node
  evaluateIfStatement(node) {
    const condition = this.evaluate(node.test);

    if (this.isTruthy(condition)) {
      return this.evaluate(node.consequent);
    } else if (node.alternate) {
      return this.evaluate(node.alternate);
    }

    return undefined;
  }

  // Evaluate a WhileStatement node
  evaluateWhileStatement(node) {
    let result = undefined;

    while (this.isTruthy(this.evaluate(node.test))) {
      result = this.evaluate(node.body);
    }

    return result;
  }

  // Evaluate a ForStatement node
  evaluateForStatement(node) {
    // Create a new scope
    const environment = new Environment(this.environment);
    const previous = this.environment;

    try {
      this.environment = environment;

      // Initializer
      if (node.init) {
        this.evaluate(node.init);
      }

      let result = undefined;

      // Loop
      while (true) {
        // Check condition
        if (node.test && !this.isTruthy(this.evaluate(node.test))) {
          break;
        }

        // Execute loop body
        result = this.evaluate(node.body);

        // Update
        if (node.update) {
          this.evaluate(node.update);
        }
      }

      return result;
    } finally {
      this.environment = previous;
    }
  }

  // Check if a value is truthy
  isTruthy(value) {
    if (value === null || value === undefined) return false;
    if (typeof value === 'boolean') return value;
    if (typeof value === 'number') return value !== 0;
    if (typeof value === 'string') return value.length > 0;
    return true;
  }
}

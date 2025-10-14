/**
 * 解释器 - 执行抽象语法树 (AST)
 */

// 环境类 - 用于存储变量和函数
export class Environment {
  constructor(parent = null) {
    this.parent = parent;
    this.variables = new Map();
  }

  // 定义变量
  define(name, value) {
    this.variables.set(name, value);
  }

  // 获取变量值
  get(name) {
    if (this.variables.has(name)) {
      return this.variables.get(name);
    }

    if (this.parent) {
      return this.parent.get(name);
    }

    throw new Error(`Undefined variable: ${name}`);
  }

  // 设置变量值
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

  // 检查变量是否存在
  has(name) {
    return this.variables.has(name) || (this.parent && this.parent.has(name));
  }
}

// 函数对象
export class JSFunction {
  constructor(declaration, closure) {
    this.declaration = declaration;
    this.closure = closure; // 闭包环境
  }

  call(interpreter, args) {
    // 创建新的函数执行环境
    const environment = new Environment(this.closure);

    // 绑定参数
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

// 返回异常 - 用于实现 return 语句
export class ReturnException extends Error {
  constructor(value) {
    super();
    this.value = value;
  }
}

// 解释器类
export class Interpreter {
  constructor() {
    this.globals = new Environment();
    this.environment = this.globals;

    // 添加内置函数
    this.defineBuiltins();
  }

  // 定义内置函数
  defineBuiltins() {
    // console.log 函数
    const consoleObj = {
      log: (...args) => {
        console.log(...args.map(arg => this.stringify(arg)));
        return undefined;
      }
    };
    // 注意：这里我们定义了 console 对象，
    // 但是 JS 引擎（如 V8 or JSC）的全局对象是不包含 console 对象的，这里只是为了方便我们调试看输出
    // 真实世界的 console 对象是由宿主环境如浏览器 or Node.js 提供的
    this.globals.define('console', consoleObj);

    // 其他内置函数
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

  // 将值转换为字符串表示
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

  // 解释程序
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

  // 评估 AST 节点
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

  // 评估程序
  evaluateProgram(node) {
    let result = undefined;
    for (const statement of node.body) {
      result = this.evaluate(statement);
    }
    return result;
  }

  // 评估二元表达式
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

  // 评估一元表达式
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

  // 评估赋值表达式
  evaluateAssignmentExpression(node) {
    const value = this.evaluate(node.right);

    if (node.left.type === 'Identifier') {
      this.environment.set(node.left.name, value);
    } else {
      throw new Error('Invalid assignment target');
    }

    return value;
  }

  // 评估函数调用
  evaluateCallExpression(node) {
    const callee = this.evaluate(node.callee);
    const args = node.arguments.map(arg => this.evaluate(arg));

    if (typeof callee === 'function') {
      // 内置函数
      return callee(...args);
    } else if (callee instanceof JSFunction) {
      // 用户定义函数
      return callee.call(this, args);
    } else {
      throw new Error(`${this.stringify(callee)} is not a function`);
    }
  }

  // 评估成员表达式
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

  // 评估数组表达式
  evaluateArrayExpression(node) {
    return node.elements.map(element =>
      element ? this.evaluate(element) : undefined
    );
  }

  // 评估对象表达式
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

  // 评估变量声明
  evaluateVariableDeclaration(node) {
    for (const declarator of node.declarations) {
      const value = declarator.init ? this.evaluate(declarator.init) : undefined;
      this.environment.define(declarator.id.name, value);
    }
    return undefined;
  }

  // 评估函数声明
  evaluateFunctionDeclaration(node) {
    const func = new JSFunction(node, this.environment);
    this.environment.define(node.id.name, func);
    return undefined;
  }

  // 评估函数表达式
  evaluateFunctionExpression(node) {
    return new JSFunction(node, this.environment);
  }

  // 评估块语句
  evaluateBlockStatement(node) {
    return this.executeBlock(node.body, new Environment(this.environment));
  }

  // 执行代码块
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

  // 评估 return 语句
  evaluateReturnStatement(node) {
    const value = node.argument ? this.evaluate(node.argument) : undefined;
    throw new ReturnException(value);
  }

  // 评估 if 语句
  evaluateIfStatement(node) {
    const condition = this.evaluate(node.test);

    if (this.isTruthy(condition)) {
      return this.evaluate(node.consequent);
    } else if (node.alternate) {
      return this.evaluate(node.alternate);
    }

    return undefined;
  }

  // 评估 while 语句
  evaluateWhileStatement(node) {
    let result = undefined;

    while (this.isTruthy(this.evaluate(node.test))) {
      result = this.evaluate(node.body);
    }

    return result;
  }

  // 评估 for 语句
  evaluateForStatement(node) {
    // 创建新的作用域
    const environment = new Environment(this.environment);
    const previous = this.environment;

    try {
      this.environment = environment;

      // 初始化
      if (node.init) {
        this.evaluate(node.init);
      }

      let result = undefined;

      // 循环
      while (true) {
        // 检查条件
        if (node.test && !this.isTruthy(this.evaluate(node.test))) {
          break;
        }

        // 执行循环体
        result = this.evaluate(node.body);

        // 更新
        if (node.update) {
          this.evaluate(node.update);
        }
      }

      return result;
    } finally {
      this.environment = previous;
    }
  }

  // 判断值是否为真
  isTruthy(value) {
    if (value === null || value === undefined) return false;
    if (typeof value === 'boolean') return value;
    if (typeof value === 'number') return value !== 0;
    if (typeof value === 'string') return value.length > 0;
    return true;
  }
}

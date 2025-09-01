/**
 * 抽象语法树 (AST) 节点定义
 */

// 基础 AST 节点类
export class ASTNode {
  constructor(type) {
    this.type = type;
  }

  toString() {
    return `${this.type}Node`;
  }
}

// 程序节点 - 根节点
export class Program extends ASTNode {
  constructor(body = []) {
    super('Program');
    this.body = body; // 语句列表
  }
}

// 字面量节点
export class Literal extends ASTNode {
  constructor(value, raw = null) {
    super('Literal');
    this.value = value;
    this.raw = raw || String(value);
  }
}

// 标识符节点
export class Identifier extends ASTNode {
  constructor(name) {
    super('Identifier');
    this.name = name;
  }
}

// 二元表达式节点
export class BinaryExpression extends ASTNode {
  constructor(operator, left, right) {
    super('BinaryExpression');
    this.operator = operator; // +, -, *, /, ==, !=, <, > 等
    this.left = left;
    this.right = right;
  }
}

// 一元表达式节点
export class UnaryExpression extends ASTNode {
  constructor(operator, argument, prefix = true) {
    super('UnaryExpression');
    this.operator = operator; // -, +, ! 等
    this.argument = argument;
    this.prefix = prefix;
  }
}

// 赋值表达式节点
export class AssignmentExpression extends ASTNode {
  constructor(operator, left, right) {
    super('AssignmentExpression');
    this.operator = operator; // =, +=, -= 等
    this.left = left;
    this.right = right;
  }
}

// 调用表达式节点
export class CallExpression extends ASTNode {
  constructor(callee, args = []) {
    super('CallExpression');
    this.callee = callee; // 被调用的函数
    this.arguments = args; // 参数列表
  }
}

// 成员表达式节点 (对象属性访问)
export class MemberExpression extends ASTNode {
  constructor(object, property, computed = false) {
    super('MemberExpression');
    this.object = object;
    this.property = property;
    this.computed = computed; // true: obj[prop], false: obj.prop
  }
}

// 变量声明节点
export class VariableDeclaration extends ASTNode {
  constructor(declarations, kind = 'var') {
    super('VariableDeclaration');
    this.declarations = declarations; // VariableDeclarator 数组
    this.kind = kind; // 'var', 'let', 'const'
  }
}

// 变量声明器节点
export class VariableDeclarator extends ASTNode {
  constructor(id, init = null) {
    super('VariableDeclarator');
    this.id = id; // 变量名 (Identifier)
    this.init = init; // 初始值表达式
  }
}

// 函数声明节点
export class FunctionDeclaration extends ASTNode {
  constructor(id, params = [], body) {
    super('FunctionDeclaration');
    this.id = id; // 函数名 (Identifier)
    this.params = params; // 参数列表 (Identifier 数组)
    this.body = body; // 函数体 (BlockStatement)
  }
}

// 函数表达式节点
export class FunctionExpression extends ASTNode {
  constructor(id, params = [], body) {
    super('FunctionExpression');
    this.id = id; // 函数名 (Identifier 或 null)
    this.params = params; // 参数列表
    this.body = body; // 函数体
  }
}

// 块语句节点
export class BlockStatement extends ASTNode {
  constructor(body = []) {
    super('BlockStatement');
    this.body = body; // 语句列表
  }
}

// 表达式语句节点
export class ExpressionStatement extends ASTNode {
  constructor(expression) {
    super('ExpressionStatement');
    this.expression = expression;
  }
}

// 返回语句节点
export class ReturnStatement extends ASTNode {
  constructor(argument = null) {
    super('ReturnStatement');
    this.argument = argument; // 返回值表达式
  }
}

// if 语句节点
export class IfStatement extends ASTNode {
  constructor(test, consequent, alternate = null) {
    super('IfStatement');
    this.test = test; // 条件表达式
    this.consequent = consequent; // if 分支
    this.alternate = alternate; // else 分支
  }
}

// while 语句节点
export class WhileStatement extends ASTNode {
  constructor(test, body) {
    super('WhileStatement');
    this.test = test; // 条件表达式
    this.body = body; // 循环体
  }
}

// for 语句节点
export class ForStatement extends ASTNode {
  constructor(init, test, update, body) {
    super('ForStatement');
    this.init = init; // 初始化表达式
    this.test = test; // 条件表达式
    this.update = update; // 更新表达式
    this.body = body; // 循环体
  }
}

// 数组表达式节点
export class ArrayExpression extends ASTNode {
  constructor(elements = []) {
    super('ArrayExpression');
    this.elements = elements; // 数组元素列表
  }
}

// 对象表达式节点
export class ObjectExpression extends ASTNode {
  constructor(properties = []) {
    super('ObjectExpression');
    this.properties = properties; // 属性列表
  }
}

// 对象属性节点
export class Property extends ASTNode {
  constructor(key, value, kind = 'init') {
    super('Property');
    this.key = key; // 属性名
    this.value = value; // 属性值
    this.kind = kind; // 'init', 'get', 'set'
  }
}

// 空语句节点
export class EmptyStatement extends ASTNode {
  constructor() {
    super('EmptyStatement');
  }
}

// AST 工具函数
export class ASTUtils {
  // 深度优先遍历 AST
  static traverse(node, visitor) {
    if (!node) return;

    // 访问当前节点
    if (visitor.enter) {
      visitor.enter(node);
    }

    // 递归访问子节点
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

    // 离开当前节点
    if (visitor.exit) {
      visitor.exit(node);
    }
  }

  // 将 AST 转换为 JSON 字符串
  static toJSON(node, indent = 2) {
    return JSON.stringify(node, null, indent);
  }

  // 简单的 AST 打印函数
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

    // 递归打印子节点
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

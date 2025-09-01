/**
 * 简单 JavaScript 引擎演示
 */

import { SimpleJSEngine } from '../src/index.js';

// 创建引擎实例
const engine = new SimpleJSEngine();

console.log('🚀 简单 JavaScript 引擎演示\n');
console.log('='.repeat(60));

// 演示用例
const demos = [
  {
    title: '基本算术运算',
    code: `
      let a = 10;
      let b = 5;
      let result = a + b * 2;
      console.log("结果:", result);
      result;
    `
  },
  {
    title: '字符串操作',
    code: `
      let name = "世界";
      let greeting = "你好, " + name + "!";
      console.log(greeting);
      greeting;
    `
  },
  {
    title: '函数定义和调用',
    code: `
      function add(x, y) {
        return x + y;
      }

      function multiply(x, y) {
        return x * y;
      }

      let sum = add(3, 4);
      let product = multiply(sum, 2);

      console.log("3 + 4 =", sum);
      console.log("结果 * 2 =", product);

      product;
    `
  },
  {
    title: '条件语句',
    code: `
      let score = 85;
      let grade;

      if (score >= 90) {
        grade = "A";
      } else if (score >= 80) {
        grade = "B";
      } else if (score >= 70) {
        grade = "C";
      } else {
        grade = "D";
      }

      console.log("分数:", score, "等级:", grade);
      grade;
    `
  },
  {
    title: '循环语句',
    code: `
      let sum = 0;

      for (let i = 1; i <= 5; i = i + 1) {
        sum = sum + i;
        console.log("i =", i, "sum =", sum);
      }

      console.log("最终结果:", sum);
      sum;
    `
  },
  {
    title: '数组操作',
    code: `
      let numbers = [1, 2, 3, 4, 5];
      console.log("数组:", numbers);

      let first = numbers[0];
      let last = numbers[4];

      console.log("第一个元素:", first);
      console.log("最后一个元素:", last);

      numbers;
    `
  },
  {
    title: '对象操作',
    code: `
      let person = {
        name: "张三",
        age: 25,
        city: "北京"
      };

      console.log("姓名:", person.name);
      console.log("年龄:", person.age);
      console.log("城市:", person.city);

      person;
    `
  },
  {
    title: '闭包和作用域',
    code: `
      function createCounter() {
        let count = 0;

        function increment() {
          count = count + 1;
          return count;
        }

        return increment;
      }

      let counter = createCounter();

      console.log("第1次调用:", counter());
      console.log("第2次调用:", counter());
      console.log("第3次调用:", counter());

      counter();
    `
  },
  {
    title: '递归函数',
    code: `
      function factorial(n) {
        if (n <= 1) {
          return 1;
        } else {
          return n * factorial(n - 1);
        }
      }

      let result = factorial(5);
      console.log("5! =", result);

      result;
    `
  }
];

// 运行演示
function runDemo(demo, index) {
  console.log(`\n📝 演示 ${index + 1}: ${demo.title}`);
  console.log('-'.repeat(40));
  console.log('代码:');
  console.log(demo.code.trim());
  console.log('\n执行结果:');

  const result = engine.run(demo.code);

  if (result.success) {
    console.log(`✅ 返回值: ${engine.interpreter.stringify(result.result)}`);
  } else {
    console.log(`❌ 错误: ${result.error}`);
  }

  console.log('-'.repeat(40));
}

// 运行所有演示
demos.forEach((demo, index) => {
  runDemo(demo, index);
});

console.log('\n🎉 演示完成！');

// 额外功能演示
console.log('\n' + '='.repeat(60));
console.log('🔧 额外功能演示');

// AST 可视化
const simpleCode = 'let x = 2 + 3 * 4;';
console.log('\n📊 AST 可视化:');
console.log('代码:', simpleCode);
console.log('\nAST 结构:');
console.log(engine.printAST(simpleCode));

// Token 分析
console.log('\n🔍 Token 分析:');
const tokenResult = engine.tokenize(simpleCode);
if (tokenResult.success) {
  tokenResult.tokens.forEach(token => {
    if (token.type !== 'EOF' && token.type !== 'NEWLINE') {
      console.log(`  ${token.toString()}`);
    }
  });
}

console.log('\n' + '='.repeat(60));
console.log('✨ 学习建议:');
console.log('1. 尝试修改演示代码，观察结果变化');
console.log('2. 添加新的语言特性（如 while 循环、数组方法等）');
console.log('3. 优化错误处理和调试信息');
console.log('4. 实现更多内置函数和对象');
console.log('5. 添加类型检查和静态分析');
console.log('\n🎓 恭喜你完成了一个简单的 JavaScript 引擎！');

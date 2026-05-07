/**
 * Simple JavaScript Engine Demo
 */

import { SimpleJSEngine } from '../src/index.js';

// Create engine instance
const engine = new SimpleJSEngine();

console.log('🚀 Simple JavaScript Engine Demo\n');
console.log('='.repeat(60));

// Demo cases
const demos = [
  {
    title: 'Basic arithmetic',
    code: `
      let a = 10;
      let b = 5;
      let result = a + b * 2;
      console.log("result:", result);
      result;
    `
  },
  {
    title: 'String operations',
    code: `
      let name = "World";
      let greeting = "Hello, " + name + "!";
      console.log(greeting);
      greeting;
    `
  },
  {
    title: 'Function declaration and invocation',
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
      console.log("result * 2 =", product);

      product;
    `
  },
  {
    title: 'Conditional statement',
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

      console.log("score:", score, "grade:", grade);
      grade;
    `
  },
  {
    title: 'Loop statement',
    code: `
      let sum = 0;

      for (let i = 1; i <= 5; i = i + 1) {
        sum = sum + i;
        console.log("i =", i, "sum =", sum);
      }

      console.log("final result:", sum);
      sum;
    `
  },
  {
    title: 'Array operations',
    code: `
      let numbers = [1, 2, 3, 4, 5];
      console.log("array:", numbers);

      let first = numbers[0];
      let last = numbers[4];

      console.log("first element:", first);
      console.log("last element:", last);

      numbers;
    `
  },
  {
    title: 'Object operations',
    code: `
      let person = {
        name: "Alice",
        age: 25,
        city: "Beijing"
      };

      console.log("name:", person.name);
      console.log("age:", person.age);
      console.log("city:", person.city);

      person;
    `
  },
  {
    title: 'Closures and scope',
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

      console.log("call #1:", counter());
      console.log("call #2:", counter());
      console.log("call #3:", counter());

      counter();
    `
  },
  {
    title: 'Recursive function',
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

// Run a single demo
function runDemo(demo, index) {
  console.log(`\n📝 演示 ${index + 1}: ${demo.title}`);
  console.log('-'.repeat(40));
  console.log('Code:');
  console.log(demo.code.trim());
  console.log('\n执行结果:');

  const result = engine.run(demo.code);

  if (result.success) {
    console.log(`✅ Result: ${engine.interpreter.stringify(result.result)}`);
  } else {
    console.log(`❌ Error: ${result.error}`);
  }

  console.log('-'.repeat(40));
}

// Run all demos
demos.forEach((demo, index) => {
  runDemo(demo, index);
});

console.log('\n🎉 演示完成！');

// Additional feature demos
console.log('\n' + '='.repeat(60));
console.log('🔧 Additional feature demos');

// AST visualization
const simpleCode = 'let x = 2 + 3 * 4;';
console.log('\n📊 AST 可视化:');
console.log('Code:', simpleCode);
console.log('\nAST 结构:');
console.log(engine.printAST(simpleCode));

// Token analysis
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
console.log('✨ Learning tips:');
console.log('1. Modify the demo code and observe the results');
console.log('2. Add new language features (e.g. while loops, array methods)');
console.log('3. Improve error handling and debug output');
console.log('4. Implement more built-in functions and objects');
console.log('5. Add type checking and static analysis');
console.log('\n🎓 恭喜你完成了一个简单的 JavaScript 引擎！');

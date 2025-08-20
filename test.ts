// 使用示例
import { describeFramework } from './dist/index.mjs';

async function testFrameworkDetection() {
  try {
    const testcases = [
      {
        path: '.',
        result: '当前项目框架检测结果:',
      },
      {
        path: './non-existent-path',
        result: '不存在路径的检测结果:',
      },
      {
        path: '/Users/zephyrlin/Desktop/shopify-ecommerce-starter',
        result: 'shopify-ecommerce-starter 的检测结果:',
      },
      {
        path: '/Users/zephyrlin/Desktop/eo-pages-ssr-csr-ssg-isr-app',
        result: 'eo-pages-ssr-csr-ssg-isr-app 的检测结果:',
      },
      {
        path: '/Users/zephyrlin/Desktop/Fast-Pizza',
        result: 'Fast-Pizza 的检测结果:',
      },
    ];

    for (const testcase of testcases) {
      const result = await describeFramework(testcase.path);
      console.log(testcase.result, result);
    }

  } catch (error) {
    console.error('测试出错:', error);
  }
}

testFrameworkDetection();

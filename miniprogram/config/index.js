/**
 * 环境配置文件
 * 根据不同环境配置不同的API地址和调试模式
 */

// 环境枚举
const ENV = {
  DEV: 'development',    // 开发环境
  TEST: 'testing',       // 测试环境
  PROD: 'production'     // 生产环境
}

// 当前环境配置
const currentEnv = ENV.DEV

// 各环境配置项
const config = {
  // 开发环境配置
  [ENV.DEV]: {
    baseUrl: 'http://localhost:8000/api',  // API基础地址
    wsUrl: 'ws://localhost:8000/ws',       // WebSocket地址
    debug: true                             // 是否开启调试模式
  },
  // 测试环境配置
  [ENV.TEST]: {
    baseUrl: 'https://test.your-domain.com/api',
    wsUrl: 'wss://test.your-domain.com/ws',
    debug: true
  },
  // 生产环境配置
  [ENV.PROD]: {
    baseUrl: 'https://your-domain.com/api',
    wsUrl: 'wss://your-domain.com/ws',
    debug: false
  }
}

module.exports = {
  env: currentEnv,
  ...config[currentEnv]
}

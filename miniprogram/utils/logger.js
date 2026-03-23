/**
 * 日志工具类
 * 根据环境配置控制日志输出级别
 */

const config = require('../config/index')

// 日志级别枚举
const levels = {
  DEBUG: 0,   // 调试级别
  INFO: 1,    // 信息级别
  WARN: 2,    // 警告级别
  ERROR: 3    // 错误级别
}

// 根据环境设置当前日志级别
const currentLevel = config.debug ? levels.DEBUG : levels.INFO

// 日志对象
const logger = {
  /**
   * 调试日志
   * @param  {...any} args 日志参数
   */
  debug(...args) {
    if (currentLevel <= levels.DEBUG) {
      console.log('[DEBUG]', ...args)
    }
  },
  
  /**
   * 信息日志
   * @param  {...any} args 日志参数
   */
  info(...args) {
    if (currentLevel <= levels.INFO) {
      console.log('[INFO]', ...args)
    }
  },
  
  /**
   * 警告日志
   * @param  {...any} args 日志参数
   */
  warn(...args) {
    if (currentLevel <= levels.WARN) {
      console.warn('[WARN]', ...args)
    }
  },
  
  /**
   * 错误日志
   * @param  {...any} args 日志参数
   */
  error(...args) {
    if (currentLevel <= levels.ERROR) {
      console.error('[ERROR]', ...args)
    }
  }
}

module.exports = logger

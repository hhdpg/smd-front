/**
 * 全局错误处理器
 * 统一捕获和处理应用错误
 */

/**
 * 错误处理器类
 */
class ErrorHandler {
  constructor() {
    this.listeners = []  // 错误监听器列表
  }

  /**
   * 捕获并处理错误
   * @param {Error} error 错误对象
   * @param {string} context 错误上下文
   */
  catch(error, context = '') {
    console.error(`[${context}]`, error)
    
    // 通知所有监听器
    this.listeners.forEach(fn => fn(error, context))
    
    // 显示错误提示
    if (error.errMsg || error.message) {
      wx.showToast({
        title: error.errMsg || error.message || '发生错误',
        icon: 'none'
      })
    }
  }

  /**
   * 添加错误监听器
   * @param {Function} callback 回调函数
   */
  on(callback) {
    this.listeners.push(callback)
  }

  /**
   * 移除错误监听器
   * @param {Function} callback 回调函数
   */
  off(callback) {
    this.listeners = this.listeners.filter(fn => fn !== callback)
  }
}

// 导出单例实例
const errorHandler = new ErrorHandler()

module.exports = errorHandler

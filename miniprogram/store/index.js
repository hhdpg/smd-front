/**
 * Store统一导出和绑定工具
 * 提供页面与Store绑定的便捷方法
 */

const { createStoreBindings } = require('mobx-miniprogram-bindings')
const userStore = require('./user.store')
const tableStore = require('./table.store')

// 统一导出所有Store
const store = {
  user: userStore,
  table: tableStore
}

/**
 * 在页面中使用Store
 * 自动绑定Store状态和方法到页面
 * 
 * @example
 * Page(useStore({
 *   data: {},
 *   onLoad() {
 *     // 可以通过this访问store状态
 *     console.log(this.user.userInfo)
 *   }
 * }))
 * 
 * @param {Object} page 页面配置对象
 * @returns {Object} 增强后的页面配置对象
 */
function useStore(page) {
  page.data = page.data || {}
  
  // 创建Store绑定
  const bindings = createStoreBindings(page, {
    store,
    fields: ['user', 'table'],  // 绑定的状态字段
    actions: {
      // 用户相关操作
      setUserInfo: 'user.setUserInfo',
      setToken: 'user.setToken',
      userLogout: 'user.logout',
      
      // 餐桌相关操作
      setTable: 'table.setTable',
      setMembers: 'table.setMembers',
      updateMember: 'table.updateMember',
      clearTable: 'table.clearTable'
    }
  })
  
  // 重写onUnload，在页面卸载时清理绑定
  const originalOnUnload = page.onUnload
  page.onUnload = function() {
    bindings.destroyStoreBindings()
    if (originalOnUnload) {
      originalOnUnload.call(this)
    }
  }
  
  return page
}

module.exports = {
  store,        // Store对象
  useStore,     // Store绑定工具函数
  userStore,    // 用户Store
  tableStore    // 餐桌Store
}

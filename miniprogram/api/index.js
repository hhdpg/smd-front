/**
 * API接口统一导出
 */

const user = require('./user')
const table = require('./table')
const settlement = require('./settlement')

module.exports = {
  user,       // 用户相关接口
  table,      // 餐桌相关接口
  settlement  // 结算相关接口
}

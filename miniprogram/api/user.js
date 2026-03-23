/**
 * 用户相关API接口
 */

const { post, get } = require('../utils/request')

module.exports = {
  /**
   * 用户登录
   * @param {Object} data 登录数据
   * @param {string} data.code 微信登录code
   * @param {string} data.avatarUrl 用户头像
   * @param {string} data.nickName 用户昵称
   * @returns {Promise} 返回token和用户信息
   */
  login: (data) => post('/auth/login', data),

  /**
   * 获取当前用户信息
   * @returns {Promise} 用户信息
   */
  getUserInfo: () => get('/users/me'),

  /**
   * 更新用户信息
   * @param {Object} data 用户数据
   * @returns {Promise} 更新后的用户信息
   */
  updateUserInfo: (data) => post('/users/me', data)
}

/**
 * 用户状态管理Store
 * 使用MobX管理用户登录状态和信息
 */

const { observable, action } = require('mobx-miniprogram')
const api = require('../api/index')

/**
 * 用户Store
 */
const userStore = observable({
  // ==================== 状态 ====================
  
  /** @type {Object|null} 用户信息对象 */
  userInfo: null,
  
  /** @type {string|null} 登录token */
  token: null,
  
  /** @type {boolean} 是否已登录 */
  isLoggedIn: false,

  // ==================== 计算属性 ====================
  
  /**
   * 获取用户昵称
   * @returns {string}
   */
  get nickName() {
    return this.userInfo?.nickName || '未登录'
  },

  /**
   * 获取用户头像
   * @returns {string}
   */
  get avatarUrl() {
    return this.userInfo?.avatarUrl || ''
  },

  // ==================== Actions ====================
  
  /**
   * 设置用户信息
   * @param {Object} userInfo 用户信息对象
   */
  setUserInfo: action(function(userInfo) {
    this.userInfo = userInfo
    this.isLoggedIn = true
    // 同步存储到本地
    wx.setStorageSync('userInfo', userInfo)
  }),

  /**
   * 设置登录token
   * @param {string} token 登录凭证
   */
  setToken: action(function(token) {
    this.token = token
    this.isLoggedIn = true
    // 同步存储到本地
    wx.setStorageSync('token', token)
  }),

  /**
   * 退出登录
   * 清除所有登录状态
   */
  logout: action(function() {
    this.userInfo = null
    this.token = null
    this.isLoggedIn = false
    // 清除本地存储
    wx.removeStorageSync('token')
    wx.removeStorageSync('userInfo')
  }),

  /**
   * 执行登录操作
   * @param {string} code 微信登录code
   * @param {string} avatarUrl 用户头像
   * @param {string} nickName 用户昵称
   * @returns {Promise} 登录结果
   */
  async login(code, avatarUrl, nickName) {
    try {
      const res = await api.user.login({ 
        code, 
        avatarUrl, 
        nickName 
      })
      // 保存登录状态
      this.setToken(res.token)
      this.setUserInfo(res.userInfo)
      return res
    } catch (err) {
      console.error('登录失败', err)
      throw err
    }
  }
})

module.exports = userStore

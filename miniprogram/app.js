/**
 * 小程序入口文件
 * 全局数据管理和生命周期处理
 */

App({
  /**
   * 全局数据
   */
  globalData: {
    userInfo: null,         // 用户信息
    token: null,            // 登录token
    tableExpireTimer: null  // 餐桌过期检查定时器
  },

  /**
   * 小程序初始化
   * @param {Object} options 启动参数
   */
  onLaunch(options) {
    // 检查登录状态
    this.checkLoginStatus()
    // 启动餐桌过期检查
    this.startExpireCheck()
  },

  /**
   * 小程序显示
   * @param {Object} options 启动参数
   */
  onShow(options) {},

  /**
   * 小程序隐藏
   */
  onHide() {
    // 清除过期检查定时器
    if (this.globalData.tableExpireTimer) {
      clearInterval(this.globalData.tableExpireTimer)
    }
  },

  /**
   * 检查登录状态
   * 从本地存储恢复登录信息
   */
  checkLoginStatus() {
    const token = wx.getStorageSync('token')
    if (token) {
      this.globalData.token = token
    }
  },

  /**
   * 启动餐桌过期检查
   * 每分钟检查一次当前餐桌是否过期
   */
  startExpireCheck() {
    this.globalData.tableExpireTimer = setInterval(() => {
      this.checkTableExpire()
    }, 60000)  // 60秒检查一次
  },

  /**
   * 检查餐桌是否过期
   * 过期则清除数据并跳转首页
   */
  async checkTableExpire() {
    const currentTable = wx.getStorageSync('currentTable')
    if (currentTable && currentTable.expiredAt) {
      const now = Date.now()
      const expiredAt = new Date(currentTable.expiredAt).getTime()
      if (now >= expiredAt) {
        // 清除过期数据
        wx.removeStorageSync('currentTable')
        wx.showToast({ title: '餐桌已过期', icon: 'none' })
        // 跳转首页
        wx.redirectTo({ url: '/pages/index/index' })
      }
    }
  },

  /**
   * 设置用户信息
   * @param {Object} userInfo 用户信息
   */
  setUserInfo(userInfo) {
    this.globalData.userInfo = userInfo
  },

  /**
   * 设置登录token
   * @param {string} token 登录凭证
   */
  setToken(token) {
    this.globalData.token = token
    wx.setStorageSync('token', token)
  },

  /**
   * 清除登录状态
   */
  clearLoginStatus() {
    this.globalData.userInfo = null
    this.globalData.token = null
    wx.removeStorageSync('token')
    wx.removeStorageSync('userInfo')
  }
})

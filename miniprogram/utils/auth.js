/**
 * 授权登录辅助工具
 * 处理用户登录状态、token管理
 */

/**
 * 检查是否已登录
 * @returns {boolean} 是否已登录
 */
function checkLogin() {
  const token = wx.getStorageSync('token')
  return !!token
}

/**
 * 获取token
 * @returns {string} token
 */
function getToken() {
  return wx.getStorageSync('token')
}

/**
 * 设置token
 * @param {string} token 
 */
function setToken(token) {
  wx.setStorageSync('token', token)
}

/**
 * 移除token
 */
function removeToken() {
  wx.removeStorageSync('token')
}

/**
 * 获取用户信息
 * @returns {Object} 用户信息
 */
function getUserInfo() {
  return wx.getStorageSync('userInfo')
}

/**
 * 设置用户信息
 * @param {Object} userInfo 用户信息
 */
function setUserInfo(userInfo) {
  wx.setStorageSync('userInfo', userInfo)
}

/**
 * 移除用户信息
 */
function removeUserInfo() {
  wx.removeStorageSync('userInfo')
}

/**
 * 调用微信登录获取code
 * @returns {Promise<string>} 登录code
 */
async function login() {
  try {
    const { code } = await wx.login()
    return code
  } catch (err) {
    console.error('登录失败', err)
    throw err
  }
}

/**
 * 退出登录
 * 清除所有登录状态
 */
function logout() {
  removeToken()
  removeUserInfo()
}

module.exports = {
  checkLogin,
  getToken,
  setToken,
  removeToken,
  getUserInfo,
  setUserInfo,
  removeUserInfo,
  login,
  logout
}

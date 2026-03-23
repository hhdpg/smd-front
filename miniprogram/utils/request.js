/**
 * 网络请求封装
 * 统一处理请求头、响应拦截、错误处理
 */

const config = require('../config/index')
const logger = require('./logger')

// API基础地址
const BASE_URL = config.baseUrl

/**
 * 请求封装函数
 * @param {Object} options 请求配置
 * @param {string} options.url 请求路径
 * @param {string} options.method 请求方法
 * @param {Object} options.data 请求数据
 * @returns {Promise} 请求Promise
 */
const request = (options) => {
  return new Promise((resolve, reject) => {
    // 获取本地存储的token
    const token = wx.getStorageSync('token')
    
    wx.request({
      url: BASE_URL + options.url,
      method: options.method || 'GET',
      data: options.data || {},
      header: {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : ''
      },
      success: (res) => {
        // 请求成功
        if (res.statusCode === 200) {
          if (res.data.code === 0) {
            // 业务成功
            resolve(res.data.data)
          } else {
            // 业务失败，显示错误信息
            wx.showToast({
              title: res.data.message || '请求失败',
              icon: 'none'
            })
            reject(res.data)
          }
        } else if (res.statusCode === 401) {
          // 未授权，清除登录状态并跳转首页
          wx.removeStorageSync('token')
          wx.navigateTo({ url: '/pages/index/index' })
          reject(res)
        } else {
          // 其他HTTP错误
          wx.showToast({
            title: '网络错误',
            icon: 'none'
          })
          reject(res)
        }
      },
      fail: (err) => {
        // 网络请求失败
        logger.error('请求失败', err)
        wx.showToast({
          title: '网络连接失败',
          icon: 'none'
        })
        reject(err)
      }
    })
  })
}

module.exports = {
  /**
   * GET请求
   * @param {string} url 请求路径
   * @param {Object} data 请求参数
   * @returns {Promise}
   */
  get: (url, data) => request({ url, method: 'GET', data }),
  
  /**
   * POST请求
   * @param {string} url 请求路径
   * @param {Object} data 请求数据
   * @returns {Promise}
   */
  post: (url, data) => request({ url, method: 'POST', data }),
  
  /**
   * PUT请求
   * @param {string} url 请求路径
   * @param {Object} data 请求数据
   * @returns {Promise}
   */
  put: (url, data) => request({ url, method: 'PUT', data }),
  
  /**
   * DELETE请求
   * @param {string} url 请求路径
   * @param {Object} data 请求数据
   * @returns {Promise}
   */
  del: (url, data) => request({ url, method: 'DELETE', data })
}

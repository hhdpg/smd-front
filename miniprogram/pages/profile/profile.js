/**
 * 个人中心页面
 * 功能：用户信息展示、当前餐桌、设置
 */

const { userStore, tableStore } = require('../../store/index')
const api = require('../../api/index')
const { showToast, showModal, clearCache } = require('../../utils/util')

Page({
  /**
   * 页面数据
   */
  data: {
    userInfo: null,       // 用户信息
    isLoggedIn: false,    // 是否已登录
    currentTable: null,   // 当前餐桌
    statusText: ''        // 状态文本
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad() {
    this.checkLogin()
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    this.loadCurrentTable()
  },

  /**
   * 检查登录状态
   */
  checkLogin() {
    const token = wx.getStorageSync('token')
    const userInfo = wx.getStorageSync('userInfo')
    if (token && userInfo) {
      this.setData({ isLoggedIn: true, userInfo })
    }
  },

  /**
   * 加载当前餐桌
   */
  async loadCurrentTable() {
    try {
      const table = await api.table.getCurrent()
      if (table) {
        const statusMap = {
          'waiting': '等待加入',
          'selecting_seat': '选座中',
          'voting': '投币中',
          'locked': '已锁定',
          'finished': '已结束'
        }
        this.setData({ 
          currentTable: table,
          statusText: statusMap[table.status] || ''
        })
      }
    } catch (err) {
      this.setData({ currentTable: null })
    }
  },

  /**
   * 跳转到登录页
   */
  goToLogin() {
    wx.navigateTo({ url: '/pages/index/index' })
  },

  /**
   * 跳转到当前餐桌
   */
  goToCurrentTable() {
    if (this.data.currentTable) {
      wx.navigateTo({
        url: `/pages/table/table?id=${this.data.currentTable.id}`
      })
    }
  },

  /**
   * 清除缓存
   */
  async clearCache() {
    const confirm = await showModal('提示', '确定清除所有缓存数据吗？')
    if (confirm) {
      // 保留登录信息
      const token = wx.getStorageSync('token')
      const userInfo = wx.getStorageSync('userInfo')
      
      try {
        const res = wx.getStorageInfoSync()
        res.keys.forEach(key => {
          if (key !== 'token' && key !== 'userInfo') {
            wx.removeStorageSync(key)
          }
        })
        showToast('清除成功', 'success')
      } catch (e) {
        showToast('清除失败')
      }
    }
  },

  /**
   * 显示关于信息
   */
  showAbout() {
    wx.showModal({
      title: '关于我们',
      content: '聚餐买单助手 v1.0.0\n\n欢乐聚餐，趣味买单！',
      showCancel: false
    })
  },

  /**
   * 退出登录
   */
  async onLogout() {
    const confirm = await showModal('提示', '确定退出登录吗？')
    if (confirm) {
      userStore.logout()
      tableStore.clearTable()
      this.setData({ 
        isLoggedIn: false, 
        userInfo: null,
        currentTable: null
      })
    }
  }
})

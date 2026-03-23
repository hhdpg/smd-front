/**
 * 首页
 * 功能：用户登录、创建餐桌、加入餐桌
 */

const { userStore, tableStore } = require('../../store/index')
const api = require('../../api/index')
const { showToast, showLoading, hideLoading, showModal } = require('../../utils/util')

Page({
  /**
   * 页面数据
   */
  data: {
    isLoggedIn: false,      // 是否已登录
    userInfo: null,         // 用户信息
    showCreateModal: false, // 显示创建餐桌弹窗
    showJoinModal: false,   // 显示加入餐桌弹窗
    roomCode: '',           // 房间号输入
    discountRate: 30,       // 调节百分比
    pendingRoomCode: null,  // 待处理的房间号(扫码进入时)
    tempAvatarUrl: '',      // 临时头像URL
    tempNickname: ''        // 临时昵称
  },

  /**
   * 生命周期函数--监听页面加载
   * @param {Object} options 页面参数
   */
  onLoad(options) {
    this.checkLogin()
    // 处理扫码进入的情况
    if (options.roomCode) {
      this.setData({ pendingRoomCode: options.roomCode.toUpperCase() })
    }
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    // 如果有待处理的房间号且已登录，直接加入
    if (this.data.pendingRoomCode && this.data.isLoggedIn) {
      this.handlePendingJoin()
    }
  },

  /**
   * 处理待加入的房间
   */
  async handlePendingJoin() {
    const roomCode = this.data.pendingRoomCode
    this.setData({ pendingRoomCode: null, roomCode })
    await this.joinTable()
  },

  /**
   * 检查登录状态
   */
  checkLogin() {
    const token = wx.getStorageSync('token')
    const userInfo = wx.getStorageSync('userInfo')
    if (token && userInfo) {
      this.setData({ isLoggedIn: true, userInfo })
      userStore.setUserInfo(userInfo)
      userStore.setToken(token)
    }
  },

  /**
   * 选择头像回调
   * @param {Object} e 事件对象
   */
  onChooseAvatar(e) {
    const { avatarUrl } = e.detail
    this.setData({ tempAvatarUrl: avatarUrl })
  },

  /**
   * 昵称输入回调
   * @param {Object} e 事件对象
   */
  onNicknameInput(e) {
    this.setData({ tempNickname: e.detail.value })
  },

  /**
   * 昵称确认回调
   * @param {Object} e 事件对象
   */
  onNicknameConfirm(e) {
    const nickname = e.detail.value
    this.setData({ tempNickname: nickname })
    this.doLogin()
  },

  /**
   * 执行登录
   */
  async doLogin() {
    if (!this.data.tempAvatarUrl) {
      return showToast('请先选择头像')
    }
    if (!this.data.tempNickname) {
      return showToast('请输入昵称')
    }

    try {
      showLoading('登录中...')
      
      // 获取微信登录code
      const { code } = await wx.login()
      
      // 调用后端登录接口
      const res = await api.user.login({
        code,
        avatarUrl: this.data.tempAvatarUrl,
        nickName: this.data.tempNickname
      })
      
      // 保存登录状态
      userStore.setToken(res.token)
      userStore.setUserInfo(res.userInfo)
      
      this.setData({ 
        isLoggedIn: true,
        userInfo: res.userInfo,
        tempAvatarUrl: '',
        tempNickname: ''
      })
      
      hideLoading()
      
      // 处理待加入的房间
      if (this.data.pendingRoomCode) {
        this.handlePendingJoin()
      }
    } catch (err) {
      hideLoading()
      showToast('登录失败')
    }
  },

  /**
   * 退出登录
   */
  async onLogout() {
    const confirm = await showModal('提示', '确定退出登录吗？')
    if (confirm) {
      userStore.logout()
      this.setData({ isLoggedIn: false, userInfo: null })
    }
  },

  /**
   * 显示创建餐桌弹窗
   */
  showCreateModal() {
    this.setData({ showCreateModal: true })
  },

  /**
   * 隐藏创建餐桌弹窗
   */
  hideCreateModal() {
    this.setData({ showCreateModal: false })
  },

  /**
   * 调节百分比变化
   * @param {Object} e 事件对象
   */
  onRateChange(e) {
    this.setData({ discountRate: e.detail.value })
  },

  /**
   * 创建餐桌
   */
  async createTable() {
    if (!this.data.isLoggedIn) {
      return showToast('请先登录')
    }

    try {
      showLoading('创建中...')
      const res = await tableStore.createTable(this.data.discountRate)
      this.hideCreateModal()
      hideLoading()
      // 跳转到餐桌详情页
      wx.navigateTo({
        url: `/pages/table/table?id=${res.table.id}`
      })
    } catch (err) {
      hideLoading()
      showToast('创建失败')
    }
  },

  /**
   * 显示加入餐桌弹窗
   */
  showJoinModal() {
    this.setData({ showJoinModal: true, roomCode: '' })
  },

  /**
   * 隐藏加入餐桌弹窗
   */
  hideJoinModal() {
    this.setData({ showJoinModal: false })
  },

  /**
   * 房间号输入回调
   * @param {Object} e 事件对象
   */
  onInputChange(e) {
    this.setData({ roomCode: e.detail.value.toUpperCase() })
  },

  /**
   * 数字键盘按键点击
   * @param {Object} e 事件对象
   */
  onKeyPress(e) {
    const key = e.currentTarget.dataset.key
    let roomCode = this.data.roomCode
    
    if (key === 'del') {
      // 删除键
      roomCode = roomCode.slice(0, -1)
    } else if (key !== '*') {
      // 数字键
      if (roomCode.length < 6) {
        roomCode += key
      }
    }
    
    this.setData({ roomCode })
    
    // 输入满6位自动提交
    if (roomCode.length === 6) {
      this.joinTable()
    }
  },

  /**
   * 加入餐桌
   */
  async joinTable() {
    if (!this.data.isLoggedIn) {
      return showToast('请先登录')
    }

    if (this.data.roomCode.length !== 6) {
      return showToast('请输入6位房间号')
    }

    try {
      showLoading('加入中...')
      const res = await tableStore.joinTable(this.data.roomCode)
      this.hideJoinModal()
      hideLoading()
      // 跳转到餐桌详情页
      wx.navigateTo({
        url: `/pages/table/table?id=${res.table.id}`
      })
    } catch (err) {
      hideLoading()
      showToast('加入失败')
    }
  },

  /**
   * 扫码加入
   */
  scanQRCode() {
    wx.scanCode({
      success: (res) => {
        let roomCode = res.result
        // 解析二维码中的房间号
        if (roomCode.includes('roomCode=')) {
          const match = roomCode.match(/roomCode=([A-Z0-9]{6})/)
          if (match) {
            roomCode = match[1]
          }
        }
        this.setData({ roomCode })
        this.joinTable()
      },
      fail: () => {
        showToast('扫码失败')
      }
    })
  },

  /**
   * 跳转到个人中心
   */
  goToProfile() {
    wx.navigateTo({ url: '/pages/profile/profile' })
  }
})

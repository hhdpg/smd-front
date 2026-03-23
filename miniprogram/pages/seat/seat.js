/**
 * 选座页面
 * 功能：圆形餐桌选座交互
 */

const { userStore, tableStore } = require('../../store/index')
const api = require('../../api/index')
const wsClient = require('../../utils/websocket')
const { showToast, showLoading, hideLoading } = require('../../utils/util')

Page({
  /**
   * 页面数据
   */
  data: {
    tableId: null,        // 餐桌ID
    members: [],          // 成员列表
    seatCount: 6,         // 座位数量
    selectedSeat: null,   // 当前选中的座位
    mySeat: null,         // 我的座位
    isLocked: false,      // 是否锁定
    currentUserId: null   // 当前用户ID
  },

  /**
   * 生命周期函数--监听页面加载
   * @param {Object} options 页面参数
   */
  onLoad(options) {
    const currentUserId = userStore.userInfo?.userId || wx.getStorageSync('userInfo')?.userId
    this.setData({ 
      tableId: options.tableId,
      isLocked: options.locked === 'true',
      currentUserId
    })
    this.loadSeats()
    this.initWebSocket()
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {
    wsClient.off('seat_selected', this.onSeatSelected)
  },

  /**
   * 加载座位信息
   */
  async loadSeats() {
    try {
      showLoading('加载中...')
      const members = await api.table.getMembers(this.data.tableId)
      const myMember = members.find(m => m.userId === this.data.currentUserId)
      
      // 确保座位数量足够
      const seatCount = Math.max(6, members.length + 2)
      
      this.setData({ 
        members,
        mySeat: myMember?.seatNumber || null,
        seatCount
      })
    } catch (err) {
      showToast('加载失败')
    } finally {
      hideLoading()
    }
  },

  /**
   * 初始化WebSocket
   */
  initWebSocket() {
    wsClient.on('seat_selected', this.onSeatSelected)
  },

  /**
   * 选座事件处理
   * @param {Object} data 事件数据
   */
  onSeatSelected(data) {
    const members = this.data.members.map(m => 
      m.userId === data.userId ? { ...m, seatNumber: data.seatNumber } : m
    )
    this.setData({ members })
  },

  /**
   * 座位点击事件
   * @param {Object} e 事件对象
   */
  onSeatTap(e) {
    if (this.data.isLocked) {
      return showToast('已锁定，不可选座')
    }
    
    if (this.data.mySeat) {
      return showToast('您已选择座位')
    }

    const seatNumber = e.detail.seatNumber
    const member = this.data.members.find(m => m.seatNumber === seatNumber)
    
    if (member) {
      return showToast('该座位已被选')
    }

    this.setData({ selectedSeat: seatNumber })
  },

  /**
   * 确认选座
   */
  async confirmSeat() {
    if (!this.data.selectedSeat) {
      return showToast('请先选择座位')
    }

    try {
      showLoading('确认中...')
      await api.table.selectSeat(this.data.tableId, { seatNumber: this.data.selectedSeat })
      
      this.setData({ mySeat: this.data.selectedSeat })
      tableStore.updateMember(this.data.currentUserId, { seatNumber: this.data.selectedSeat })
      
      hideLoading()
      showToast('选座成功', 'success')
      
      // 延迟返回
      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
    } catch (err) {
      hideLoading()
      showToast('选座失败')
    }
  },

  /**
   * 随机分配座位
   */
  randomAssign() {
    if (this.data.mySeat) {
      return showToast('您已选择座位')
    }

    // 获取可用座位
    const occupiedSeats = this.data.members.map(m => m.seatNumber).filter(Boolean)
    const availableSeats = []
    for (let i = 1; i <= this.data.seatCount; i++) {
      if (!occupiedSeats.includes(i)) {
        availableSeats.push(i)
      }
    }
    
    if (availableSeats.length === 0) {
      return showToast('没有可用座位')
    }

    // 随机选择一个座位
    const randomIndex = Math.floor(Math.random() * availableSeats.length)
    const randomSeat = availableSeats[randomIndex]
    
    this.setData({ selectedSeat: randomSeat })
  },

  /**
   * 返回上一页
   */
  goBack() {
    wx.navigateBack()
  }
})

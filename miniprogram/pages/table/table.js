/**
 * 餐桌详情页
 * 功能：展示餐桌信息、成员列表、状态流转、WebSocket实时同步
 */

const { userStore, tableStore } = require('../../store/index')
const api = require('../../api/index')
const wsClient = require('../../utils/websocket')
const { showToast, showLoading, hideLoading, showModal, copyToClipboard } = require('../../utils/util')

Page({
  /**
   * 页面数据
   */
  data: {
    tableId: null,           // 餐桌ID
    tableInfo: null,         // 餐桌信息
    members: [],             // 成员列表
    isAdmin: false,          // 是否为管理员
    status: '',              // 餐桌状态
    statusText: '',          // 状态文本
    roomCode: '',            // 房间号
    discountRate: 30,        // 调节百分比
    memberCount: 0,          // 成员数量
    selectedSeatCount: 0,    // 已选座人数
    votedCount: 0,           // 已投币人数
    isLocked: false,         // 是否锁定
    showInputModal: false,   // 显示输入金额弹窗
    totalAmount: '',         // 总金额
    showApprovalModal: false,// 显示审批弹窗
    applicant: null          // 申请加入者信息
  },

  /**
   * 获取状态文本
   * @param {string} status 状态码
   * @returns {string} 状态文本
   */
  getStatusText(status) {
    const statusMap = {
      'waiting': '等待加入',
      'selecting_seat': '选座中',
      'voting': '投币中',
      'locked': '已锁定',
      'finished': '已结束'
    }
    return statusMap[status] || ''
  },

  /**
   * 生命周期函数--监听页面加载
   * @param {Object} options 页面参数
   */
  onLoad(options) {
    this.setData({ tableId: options.id })
    this.loadTableInfo()
    this.initWebSocket()
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {
    // 取消WebSocket事件监听
    wsClient.off('member_joined', this.onMemberJoined)
    wsClient.off('member_left', this.onMemberLeft)
    wsClient.off('seat_selected', this.onSeatSelected)
    wsClient.off('coins_voted', this.onCoinsVoted)
    wsClient.off('status_changed', this.onStatusChanged)
    wsClient.off('join_request', this.onJoinRequest)
    wsClient.off('table_finished', this.onTableFinished)
  },

  /**
   * 加载餐桌信息
   */
  async loadTableInfo() {
    try {
      showLoading('加载中...')
      const table = await api.table.getById(this.data.tableId)
      const members = await api.table.getMembers(this.data.tableId)
      
      // 判断是否为管理员
      const currentUserId = userStore.userInfo?.userId || wx.getStorageSync('userInfo')?.userId
      const isAdmin = table.currentAdminId === currentUserId
      const selectedSeatCount = members.filter(m => m.seatNumber).length
      const votedCount = members.filter(m => m.coins !== undefined && m.coins !== null).length
      
      this.setData({
        tableInfo: table,
        members,
        isAdmin,
        status: table.status,
        statusText: this.getStatusText(table.status),
        roomCode: table.roomCode,
        discountRate: table.discountRate,
        memberCount: members.length,
        selectedSeatCount,
        votedCount,
        isLocked: table.status === 'locked'
      })
      
      // 同步到Store
      tableStore.setTable(table)
      tableStore.setMembers(members)
      hideLoading()
    } catch (err) {
      hideLoading()
      showToast('加载失败')
    }
  },

  /**
   * 初始化WebSocket
   */
  initWebSocket() {
    // 监听各种事件
    wsClient.on('member_joined', this.onMemberJoined)
    wsClient.on('member_left', this.onMemberLeft)
    wsClient.on('seat_selected', this.onSeatSelected)
    wsClient.on('coins_voted', this.onCoinsVoted)
    wsClient.on('status_changed', this.onStatusChanged)
    wsClient.on('join_request', this.onJoinRequest)
    wsClient.on('table_finished', this.onTableFinished)
    
    // 加入餐桌房间
    wsClient.emit('join_table', { tableId: this.data.tableId })
  },

  /**
   * 成员加入事件处理
   * @param {Object} data 事件数据
   */
  onMemberJoined(data) {
    const members = [...this.data.members, data.member]
    this.setData({ members, memberCount: members.length })
  },

  /**
   * 成员离开事件处理
   * @param {Object} data 事件数据
   */
  onMemberLeft(data) {
    const members = this.data.members.filter(m => m.userId !== data.userId)
    this.setData({ members, memberCount: members.length })
    
    // 如果有新管理员，更新状态
    if (data.newAdminId) {
      const currentUserId = userStore.userInfo?.userId || wx.getStorageSync('userInfo')?.userId
      this.setData({ isAdmin: data.newAdminId === currentUserId })
    }
  },

  /**
   * 选座事件处理
   * @param {Object} data 事件数据
   */
  onSeatSelected(data) {
    const members = this.data.members.map(m => 
      m.userId === data.userId ? { ...m, seatNumber: data.seatNumber } : m
    )
    const selectedSeatCount = members.filter(m => m.seatNumber).length
    this.setData({ members, selectedSeatCount })
  },

  /**
   * 投币事件处理
   * @param {Object} data 事件数据
   */
  onCoinsVoted(data) {
    const members = this.data.members.map(m => 
      m.userId === data.userId ? { ...m, coins: data.coins } : m
    )
    const votedCount = members.filter(m => m.coins !== undefined && m.coins !== null).length
    this.setData({ members, votedCount })
  },

  /**
   * 状态变更事件处理
   * @param {Object} data 事件数据
   */
  onStatusChanged(data) {
    this.setData({ 
      status: data.status, 
      statusText: this.getStatusText(data.status),
      isLocked: data.status === 'locked' 
    })
  },

  /**
   * 加入申请事件处理
   * @param {Object} data 事件数据
   */
  onJoinRequest(data) {
    if (this.data.isAdmin) {
      this.setData({ showApprovalModal: true, applicant: data.userInfo })
    }
  },

  /**
   * 餐桌结束事件处理
   * @param {Object} data 事件数据
   */
  onTableFinished(data) {
    wx.redirectTo({
      url: `/pages/result/result?tableId=${this.data.tableId}`
    })
  },

  /**
   * 前往选座页
   */
  goToSeatPage() {
    if (this.data.status !== 'selecting_seat') {
      return showToast('选座尚未开始')
    }
    if (this.data.isLocked) {
      return showToast('已锁定，不可选座')
    }
    wx.navigateTo({ url: `/pages/seat/seat?tableId=${this.data.tableId}` })
  },

  /**
   * 前往投币页
   */
  goToCoinsPage() {
    if (this.data.status !== 'voting') {
      return showToast('投币尚未开始')
    }
    if (this.data.isLocked) {
      return showToast('已锁定，不可投币')
    }
    wx.navigateTo({ url: `/pages/coins/coins?tableId=${this.data.tableId}` })
  },

  /**
   * 开启选座
   */
  async startSelectingSeats() {
    if (this.data.memberCount < 2) {
      return showToast('至少需要2人才能开始')
    }
    try {
      await api.table.startSelectingSeats(this.data.tableId)
      showToast('选座已开始', 'success')
    } catch (err) {
      showToast('操作失败')
    }
  },

  /**
   * 开启投币
   */
  async startVoting() {
    try {
      await api.table.startVoting(this.data.tableId)
      showToast('投币已开始', 'success')
    } catch (err) {
      showToast('操作失败')
    }
  },

  /**
   * 切换锁定状态
   */
  async toggleLock() {
    try {
      if (this.data.isLocked) {
        await api.table.unlock(this.data.tableId)
        this.setData({ isLocked: false })
        showToast('已解锁', 'success')
      } else {
        await api.table.lock(this.data.tableId)
        this.setData({ isLocked: true })
        showToast('已锁定', 'success')
      }
    } catch (err) {
      showToast('操作失败')
    }
  },

  /**
   * 显示输入金额弹窗
   */
  showInputAmountModal() {
    this.setData({ showInputModal: true, totalAmount: '' })
  },

  /**
   * 隐藏输入金额弹窗
   */
  hideInputModal() {
    this.setData({ showInputModal: false })
  },

  /**
   * 金额输入回调
   * @param {Object} e 事件对象
   */
  onAmountInput(e) {
    this.setData({ totalAmount: e.detail.value })
  },

  /**
   * 结束用餐并结算
   */
  async finishTable() {
    const amount = parseFloat(this.data.totalAmount)
    if (!amount || amount <= 0) {
      return showToast('请输入有效金额')
    }
    
    try {
      showLoading('计算中...')
      await api.table.finish(this.data.tableId, { totalAmount: amount })
      hideLoading()
      this.hideInputModal()
      // 跳转到结果页
      wx.redirectTo({
        url: `/pages/result/result?tableId=${this.data.tableId}`
      })
    } catch (err) {
      hideLoading()
      showToast('操作失败')
    }
  },

  /**
   * 同意加入申请
   */
  async onApproveJoin() {
    try {
      await api.table.approveJoin(this.data.tableId, this.data.applicant.userId)
      this.setData({ showApprovalModal: false, applicant: null })
      showToast('已同意', 'success')
    } catch (err) {
      showToast('操作失败')
    }
  },

  /**
   * 拒绝加入申请
   */
  onRejectJoin() {
    this.setData({ showApprovalModal: false, applicant: null })
  },

  /**
   * 离开餐桌
   */
  async leaveTable() {
    const confirm = await showModal('提示', '确定退出餐桌吗？')
    if (confirm) {
      try {
        await tableStore.leaveTable()
        wx.redirectTo({ url: '/pages/index/index' })
      } catch (err) {
        showToast('退出失败')
      }
    }
  },

  /**
   * 解散餐桌
   */
  async dissolveTable() {
    const confirm = await showModal('提示', '确定解散餐桌吗？所有成员将被移出。')
    if (confirm) {
      try {
        await api.table.dissolve(this.data.tableId)
        tableStore.clearTable()
        wx.redirectTo({ url: '/pages/index/index' })
      } catch (err) {
        showToast('解散失败')
      }
    }
  },

  /**
   * 分享功能
   * @returns {Object} 分享配置
   */
  onShareAppMessage() {
    return {
      title: '快来加入我的餐桌！',
      path: `/pages/index/index?roomCode=${this.data.roomCode}`,
      imageUrl: '/assets/images/share.png'
    }
  },

  /**
   * 复制房间号
   */
  copyRoomCode() {
    copyToClipboard(this.data.roomCode, '房间号已复制')
  }
})

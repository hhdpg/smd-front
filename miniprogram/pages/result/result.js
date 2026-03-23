/**
 * 结算结果页面
 * 功能：展示结算结果、转账付款、收款进度
 */

const { userStore, tableStore } = require('../../store/index')
const api = require('../../api/index')
const wsClient = require('../../utils/websocket')
const { showToast, showLoading, hideLoading, showModal } = require('../../utils/util')

Page({
  /**
   * 页面数据
   */
  data: {
    tableId: null,              // 餐桌ID
    settlements: [],            // 结算列表
    totalAmount: 0,             // 总金额
    discountRate: 0,            // 调节百分比
    mySettlement: null,         // 我的结算信息
    isAdmin: false,             // 是否为管理员
    paidCount: 0,               // 已支付人数
    unpaidCount: 0,             // 未支付人数
    totalPaid: 0,               // 已支付总额
    showAnimation: true,        // 是否显示动画
    revealIndex: 0,             // 揭晓索引
    adminPaymentInfo: null,     // 管理员支付信息
    showPaymentCodeModal: false,// 显示支付码弹窗
    currentUserId: null         // 当前用户ID
  },

  /**
   * 生命周期函数--监听页面加载
   * @param {Object} options 页面参数
   */
  onLoad(options) {
    const currentUserId = userStore.userInfo?.userId || wx.getStorageSync('userInfo')?.userId
    this.setData({ 
      tableId: options.tableId,
      currentUserId
    })
    this.loadSettlements()
    this.initWebSocket()
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {
    wsClient.off('payment_confirmed', this.onPaymentConfirmed)
    if (this.revealTimer) {
      clearInterval(this.revealTimer)
    }
  },

  /**
   * 加载结算信息
   */
  async loadSettlements() {
    try {
      showLoading('加载中...')
      
      const [settlements, tableInfo] = await Promise.all([
        api.settlement.getSettlements(this.data.tableId),
        api.table.getById(this.data.tableId)
      ])
      
      // 找到我的结算信息
      const mySettlement = settlements.find(s => s.userId === this.data.currentUserId)
      const isAdmin = tableInfo.currentAdminId === this.data.currentUserId
      
      // 统计支付情况
      const paidCount = settlements.filter(s => s.isPaid).length
      const unpaidCount = settlements.length - paidCount
      const totalPaid = settlements.filter(s => s.isPaid).reduce((sum, s) => sum + s.finalAmount, 0)
      
      this.setData({
        settlements,
        totalAmount: tableInfo.totalAmount,
        discountRate: tableInfo.discountRate,
        mySettlement,
        isAdmin,
        paidCount,
        unpaidCount,
        totalPaid,
        adminPaymentInfo: tableInfo.adminPaymentInfo
      })
      
      hideLoading()
      
      // 开始揭晓动画
      this.startRevealAnimation()
    } catch (err) {
      hideLoading()
      showToast('加载失败')
    }
  },

  /**
   * 初始化WebSocket
   */
  initWebSocket() {
    wsClient.on('payment_confirmed', this.onPaymentConfirmed)
  },

  /**
   * 支付确认事件处理
   * @param {Object} data 事件数据
   */
  onPaymentConfirmed(data) {
    const settlements = this.data.settlements.map(s => 
      s.userId === data.userId ? { ...s, isPaid: true, paidAt: data.paidAt } : s
    )
    const paidCount = settlements.filter(s => s.isPaid).length
    const unpaidCount = settlements.length - paidCount
    const totalPaid = settlements.filter(s => s.isPaid).reduce((sum, s) => sum + s.finalAmount, 0)
    
    this.setData({ settlements, paidCount, unpaidCount, totalPaid })
  },

  /**
   * 开始揭晓动画
   */
  startRevealAnimation() {
    this.revealTimer = setInterval(() => {
      if (this.data.revealIndex >= this.data.settlements.length) {
        clearInterval(this.revealTimer)
        this.setData({ showAnimation: false })
        return
      }
      
      this.setData({ revealIndex: this.data.revealIndex + 1 })
    }, 500)
  },

  /**
   * 确认转账
   */
  async confirmPay() {
    if (!this.data.mySettlement) return
    
    const amount = this.data.mySettlement.finalAmount
    
    const confirm = await showModal('确认转账', `即将转账 ¥${amount.toFixed(2)} 给管理员，确认吗？`)
    
    if (confirm) {
      this.doTransfer(amount)
    }
  },

  /**
   * 执行转账
   * @param {number} amount 转账金额
   */
  async doTransfer(amount) {
    try {
      if (this.data.adminPaymentInfo?.paymentType === 'wxpay') {
        // 微信支付
        await this.wxPayTransfer(amount)
      } else {
        // 显示收款码
        this.showPaymentCode()
      }
    } catch (err) {
      showToast('转账失败')
    }
  },

  /**
   * 微信支付转账
   * @param {number} amount 支付金额
   */
  async wxPayTransfer(amount) {
    try {
      showLoading('发起支付...')
      
      const payResult = await api.settlement.initiatePay(
        this.data.mySettlement.id,
        { amount }
      )
      
      // 调起微信支付
      await wx.requestPayment({
        timeStamp: payResult.timeStamp,
        nonceStr: payResult.nonceStr,
        package: payResult.package,
        signType: payResult.signType,
        paySign: payResult.paySign
      })
      
      // 确认支付
      await api.settlement.confirmPay(this.data.mySettlement.id)
      
      hideLoading()
      showToast('转账成功', 'success')
      
      this.onPaymentConfirmed({ userId: this.data.currentUserId, paidAt: new Date() })
    } catch (err) {
      hideLoading()
      if (err.errMsg !== 'requestPayment:fail cancel') {
        showToast('支付失败')
      }
    }
  },

  /**
   * 显示收款码
   */
  showPaymentCode() {
    this.setData({ showPaymentCodeModal: true })
  },

  /**
   * 隐藏收款码
   */
  hidePaymentCodeModal() {
    this.setData({ showPaymentCodeModal: false })
  },

  /**
   * 标记为已支付(管理员操作)
   * @param {Object} e 事件对象
   */
  async markAsPaid(e) {
    const { userId } = e.currentTarget.dataset
    const settlement = this.data.settlements.find(s => s.userId === userId)
    
    if (!settlement || settlement.isPaid) return
    
    const confirm = await showModal('确认收款', `确认收到 ${settlement.nickName} 的 ¥${settlement.finalAmount.toFixed(2)} 吗？`)
    
    if (confirm) {
      try {
        await api.settlement.confirmPay(settlement.id)
        this.onPaymentConfirmed({ userId, paidAt: new Date() })
        showToast('已确认', 'success')
      } catch (err) {
        showToast('操作失败')
      }
    }
  },

  /**
   * 解散餐桌
   */
  async dissolveTable() {
    const confirm = await showModal('解散餐桌', '确定解散餐桌吗？解散后数据将清空。')
    
    if (confirm) {
      try {
        await api.table.dissolve(this.data.tableId)
        tableStore.clearTable()
        wx.redirectTo({ url: '/pages/index/index' })
      } catch (err) {
        showToast('解散失败')
      }
    }
  }
})

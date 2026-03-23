/**
 * 投金币页面
 * 功能：选择投币数量，参与金额调节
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
    tableId: null,        // 餐桌ID
    coins: 1,             // 当前金币数量
    myCoins: null,        // 我已投的金币
    isLocked: false,      // 是否锁定
    hasVoted: false,      // 是否已投票
    animating: false,     // 是否播放动画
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
    this.loadMyCoins()
    this.initWebSocket()
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {
    wsClient.off('coins_voted', this.onCoinsVoted)
  },

  /**
   * 加载我的投币信息
   */
  async loadMyCoins() {
    try {
      const members = await api.table.getMembers(this.data.tableId)
      const myMember = members.find(m => m.userId === this.data.currentUserId)
      
      if (myMember && myMember.coins !== undefined && myMember.coins !== null) {
        this.setData({ 
          myCoins: myMember.coins,
          coins: myMember.coins,
          hasVoted: true
        })
      }
    } catch (err) {
      console.error('加载失败', err)
    }
  },

  /**
   * 初始化WebSocket
   */
  initWebSocket() {
    wsClient.on('coins_voted', this.onCoinsVoted)
  },

  /**
   * 投币事件处理
   * @param {Object} data 事件数据
   */
  onCoinsVoted(data) {
    if (data.userId === this.data.currentUserId) {
      this.setData({ hasVoted: true, myCoins: data.coins })
    }
  },

  /**
   * 滑动条值变化
   * @param {Object} e 事件对象
   */
  onCoinChange(e) {
    this.setData({ 
      coins: e.detail.value,
      animating: true 
    })
    setTimeout(() => this.setData({ animating: false }), 300)
  },

  /**
   * 增加金币
   */
  increase() {
    if (this.data.coins < 5) {
      this.setData({ 
        coins: this.data.coins + 1,
        animating: true 
      })
      setTimeout(() => this.setData({ animating: false }), 300)
    }
  },

  /**
   * 减少金币
   */
  decrease() {
    if (this.data.coins > 0) {
      this.setData({ coins: this.data.coins - 1 })
    }
  },

  /**
   * 确认投币
   */
  async confirmVote() {
    if (this.data.isLocked) {
      return showToast('已锁定，不可更改')
    }

    if (this.data.hasVoted) {
      const confirm = await showModal('提示', '您已投过币，确定要修改吗？')
      if (!confirm) return
    }

    try {
      showLoading('提交中...')
      await api.table.voteCoins(this.data.tableId, { coins: this.data.coins })
      
      tableStore.updateMember(this.data.currentUserId, { coins: this.data.coins })
      
      hideLoading()
      showToast('投币成功', 'success')
      
      this.setData({ hasVoted: true, myCoins: this.data.coins })
      
      // 延迟返回
      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
    } catch (err) {
      hideLoading()
      showToast('投币失败')
    }
  },

  /**
   * 跳过投币(默认1币)
   */
  async skipVote() {
    const confirm = await showModal('跳过投币', '不投币将默认投1颗金币，确定跳过吗？')
    if (confirm) {
      this.setData({ coins: 1 })
      this.confirmVote()
    }
  }
})

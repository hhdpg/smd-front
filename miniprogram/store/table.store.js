/**
 * 餐桌状态管理Store
 * 使用MobX管理餐桌相关状态
 */

const { observable, action } = require('mobx-miniprogram')
const api = require('../api/index')

/**
 * 餐桌Store
 */
const tableStore = observable({
  // ==================== 状态 ====================
  
  /** @type {Object|null} 当前餐桌信息 */
  currentTable: null,
  
  /** @type {Array} 餐桌成员列表 */
  members: [],
  
  /** @type {Array} 结算结果列表 */
  settlements: [],
  
  /** @type {Array} 座位列表 */
  seats: [],

  // ==================== 计算属性 ====================
  
  /**
   * 获取餐桌ID
   * @returns {string|undefined}
   */
  get tableId() {
    return this.currentTable?.id
  },

  /**
   * 获取房间号
   * @returns {string|undefined}
   */
  get roomCode() {
    return this.currentTable?.roomCode
  },

  /**
   * 获取餐桌状态
   * @returns {string|undefined}
   */
  get status() {
    return this.currentTable?.status
  },

  /**
   * 判断当前用户是否为管理员
   * @returns {boolean}
   */
  get isAdmin() {
    return this.currentTable?.currentAdminId === this.currentTable?.userId
  },

  /**
   * 获取成员数量
   * @returns {number}
   */
  get memberCount() {
    return this.members.length
  },

  /**
   * 获取已选座人数
   * @returns {number}
   */
  get selectedSeatCount() {
    return this.members.filter(m => m.seatNumber).length
  },

  /**
   * 获取已投币人数
   * @returns {number}
   */
  get votedCount() {
    return this.members.filter(m => m.coins !== undefined && m.coins !== null).length
  },

  // ==================== Actions ====================
  
  /**
   * 设置当前餐桌
   * @param {Object} table 餐桌信息
   */
  setTable: action(function(table) {
    this.currentTable = table
    // 同步存储到本地
    wx.setStorageSync('currentTable', table)
  }),

  /**
   * 设置成员列表
   * @param {Array} members 成员列表
   */
  setMembers: action(function(members) {
    this.members = members
  }),

  /**
   * 设置结算结果
   * @param {Array} settlements 结算列表
   */
  setSettlements: action(function(settlements) {
    this.settlements = settlements
  }),

  /**
   * 更新单个成员信息
   * @param {string} userId 用户ID
   * @param {Object} data 更新的数据
   */
  updateMember: action(function(userId, data) {
    const index = this.members.findIndex(m => m.userId === userId)
    if (index !== -1) {
      this.members[index] = { ...this.members[index], ...data }
    }
  }),

  /**
   * 更新餐桌状态
   * @param {string} status 新状态
   */
  updateStatus: action(function(status) {
    if (this.currentTable) {
      this.currentTable.status = status
      wx.setStorageSync('currentTable', this.currentTable)
    }
  }),

  /**
   * 清除餐桌状态
   */
  clearTable: action(function() {
    this.currentTable = null
    this.members = []
    this.settlements = []
    this.seats = []
    wx.removeStorageSync('currentTable')
  }),

  // ==================== 异步操作 ====================
  
  /**
   * 创建新餐桌
   * @param {number} discountRate 调节百分比
   * @returns {Promise} 创建结果
   */
  async createTable(discountRate) {
    const res = await api.table.create({ discountRate })
    this.setTable(res.table)
    this.setMembers(res.members)
    return res
  },

  /**
   * 加入餐桌
   * @param {string} roomCode 房间号
   * @returns {Promise} 加入结果
   */
  async joinTable(roomCode) {
    // 先根据房间号获取餐桌信息
    const table = await api.table.getByCode(roomCode)
    // 再执行加入操作
    const res = await api.table.join(table.id, { roomCode })
    this.setTable(res.table)
    this.setMembers(res.members)
    return res
  },

  /**
   * 离开餐桌
   * @returns {Promise}
   */
  async leaveTable() {
    if (this.currentTable) {
      await api.table.leave(this.tableId, this.currentTable.userId)
      this.clearTable()
    }
  },

  /**
   * 选择座位
   * @param {number} seatNumber 座位号
   * @returns {Promise}
   */
  async selectSeat(seatNumber) {
    await api.table.selectSeat(this.tableId, { seatNumber })
    this.updateMember(this.currentTable.userId, { seatNumber })
  },

  /**
   * 投金币
   * @param {number} coins 金币数量
   * @returns {Promise}
   */
  async voteCoins(coins) {
    await api.table.voteCoins(this.tableId, { coins })
    this.updateMember(this.currentTable.userId, { coins })
  }
})

module.exports = tableStore

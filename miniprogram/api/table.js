/**
 * 餐桌相关API接口
 */

const { get, post, del } = require('../utils/request')

module.exports = {
  /**
   * 创建新餐桌
   * @param {Object} data 餐桌数据
   * @param {number} data.discountRate 调节百分比
   * @returns {Promise} 返回餐桌信息和成员列表
   */
  create: (data) => post('/tables', data),

  /**
   * 根据ID获取餐桌信息
   * @param {string} id 餐桌ID
   * @returns {Promise} 餐桌信息
   */
  getById: (id) => get(`/tables/${id}`),

  /**
   * 根据房间号获取餐桌信息
   * @param {string} roomCode 房间号
   * @returns {Promise} 餐桌信息
   */
  getByCode: (roomCode) => get(`/tables/code/${roomCode}`),

  /**
   * 获取当前用户所在的餐桌
   * @returns {Promise} 餐桌信息
   */
  getCurrent: () => get('/tables/current'),

  /**
   * 加入餐桌
   * @param {string} id 餐桌ID
   * @param {Object} data 加入数据
   * @param {string} data.roomCode 房间号
   * @returns {Promise} 返回餐桌信息和成员列表
   */
  join: (id, data) => post(`/tables/${id}/join`, data),

  /**
   * 离开餐桌
   * @param {string} id 餐桌ID
   * @param {string} userId 用户ID
   * @returns {Promise}
   */
  leave: (id, userId) => del(`/tables/${id}/leave/${userId}`),

  /**
   * 同意加入申请
   * @param {string} id 餐桌ID
   * @param {string} userId 申请用户ID
   * @returns {Promise}
   */
  approveJoin: (id, userId) => post(`/tables/${id}/approve-join/${userId}`),

  /**
   * 拒绝加入申请
   * @param {string} id 餐桌ID
   * @param {string} userId 申请用户ID
   * @returns {Promise}
   */
  rejectJoin: (id, userId) => post(`/tables/${id}/reject-join/${userId}`),

  /**
   * 开启选座阶段
   * @param {string} id 餐桌ID
   * @returns {Promise}
   */
  startSelectingSeats: (id) => post(`/tables/${id}/start-selecting-seats`),

  /**
   * 开启投币阶段
   * @param {string} id 餐桌ID
   * @returns {Promise}
   */
  startVoting: (id) => post(`/tables/${id}/start-voting`),

  /**
   * 锁定餐桌
   * @param {string} id 餐桌ID
   * @returns {Promise}
   */
  lock: (id) => post(`/tables/${id}/lock`),

  /**
   * 解锁餐桌
   * @param {string} id 餐桌ID
   * @returns {Promise}
   */
  unlock: (id) => post(`/tables/${id}/unlock`),

  /**
   * 结束用餐并结算
   * @param {string} id 餐桌ID
   * @param {Object} data 结算数据
   * @param {number} data.totalAmount 总金额
   * @returns {Promise} 结算结果
   */
  finish: (id, data) => post(`/tables/${id}/finish`, data),

  /**
   * 解散餐桌
   * @param {string} id 餐桌ID
   * @returns {Promise}
   */
  dissolve: (id) => post(`/tables/${id}/dissolve`),

  /**
   * 转让管理员
   * @param {string} id 餐桌ID
   * @param {string} userId 新管理员ID
   * @returns {Promise}
   */
  transferAdmin: (id, userId) => post(`/tables/${id}/transfer-admin/${userId}`),

  /**
   * 获取餐桌成员列表
   * @param {string} id 餐桌ID
   * @returns {Promise} 成员列表
   */
  getMembers: (id) => get(`/tables/${id}/members`),

  /**
   * 选择座位
   * @param {string} id 餐桌ID
   * @param {Object} data 座位数据
   * @param {number} data.seatNumber 座位号
   * @returns {Promise}
   */
  selectSeat: (id, data) => post(`/tables/${id}/members/me/seat`, data),

  /**
   * 投金币
   * @param {string} id 餐桌ID
   * @param {Object} data 投币数据
   * @param {number} data.coins 金币数量
   * @returns {Promise}
   */
  voteCoins: (id, data) => post(`/tables/${id}/members/me/coins`, data),

  /**
   * 踢出成员
   * @param {string} id 餐桌ID
   * @param {string} userId 成员ID
   * @returns {Promise}
   */
  kickMember: (id, userId) => del(`/tables/${id}/members/${userId}`)
}

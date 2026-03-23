/**
 * 结算相关API接口
 */

const { get, post } = require('../utils/request')

module.exports = {
  /**
   * 获取餐桌的所有结算记录
   * @param {string} tableId 餐桌ID
   * @returns {Promise} 结算记录列表
   */
  getSettlements: (tableId) => get(`/tables/${tableId}/settlements`),

  /**
   * 确认已支付
   * @param {string} settlementId 结算记录ID
   * @returns {Promise}
   */
  confirmPay: (settlementId) => post(`/settlements/${settlementId}/pay`),

  /**
   * 发起微信支付
   * @param {string} settlementId 结算记录ID
   * @param {Object} data 支付数据
   * @param {number} data.amount 支付金额
   * @returns {Promise} 微信支付参数
   */
  initiatePay: (settlementId, data) => post(`/settlements/${settlementId}/initiate-pay`, data),

  /**
   * 获取当前用户的结算信息
   * @param {string} tableId 餐桌ID
   * @returns {Promise} 结算信息
   */
  getMySettlement: (tableId) => get(`/tables/${tableId}/settlements/me`)
}

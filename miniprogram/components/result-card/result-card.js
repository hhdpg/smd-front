/**
 * 结果卡片组件
 * 展示单个成员的结算结果
 */

Component({
  /**
   * 组件属性
   */
  properties: {
    /** @type {Object} 结算数据 */
    item: {
      type: Object,
      value: {}
    },
    
    /** @type {boolean} 是否已揭晓(用于动画) */
    revealed: {
      type: Boolean,
      value: false
    }
  }
})

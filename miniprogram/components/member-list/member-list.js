/**
 * 成员列表组件
 * 展示餐桌成员信息，支持管理员踢人功能
 */

Component({
  /**
   * 组件属性
   */
  properties: {
    /** @type {Array} 成员列表 */
    members: {
      type: Array,
      value: []
    },
    
    /** @type {string} 管理员用户ID */
    adminId: {
      type: String,
      value: ''
    },
    
    /** @type {boolean} 当前用户是否为管理员 */
    isAdmin: {
      type: Boolean,
      value: false
    },
    
    /** @type {boolean} 是否显示踢人按钮 */
    showKick: {
      type: Boolean,
      value: false
    }
  },

  /**
   * 组件方法
   */
  methods: {
    /**
     * 踢出成员
     * @param {Object} e 事件对象
     */
    onKick(e) {
      const userId = e.currentTarget.dataset.userId
      this.triggerEvent('kick', { userId })
    }
  }
})

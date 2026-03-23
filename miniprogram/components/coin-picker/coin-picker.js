/**
 * 金币选择器组件
 * 支持滑动条和加减按钮选择金币数量
 */

Component({
  /**
   * 组件属性
   */
  properties: {
    /** @type {number} 当前金币数量 */
    value: {
      type: Number,
      value: 1
    }
  },

  /**
   * 组件数据
   */
  data: {
    coinList: [0, 1, 2, 3, 4],  // 金币显示列表
    animating: false             // 是否正在播放动画
  },

  /**
   * 组件方法
   */
  methods: {
    /**
     * 增加金币
     */
    increase() {
      if (this.data.value < 5) {
        this.setData({ animating: true })
        this.triggerEvent('change', { value: this.data.value + 1 })
        // 动画结束后重置状态
        setTimeout(() => this.setData({ animating: false }), 300)
      }
    },

    /**
     * 减少金币
     */
    decrease() {
      if (this.data.value > 0) {
        this.triggerEvent('change', { value: this.data.value - 1 })
      }
    },

    /**
     * 滑动条值变化事件
     * @param {Object} e 事件对象
     */
    onSliderChange(e) {
      this.triggerEvent('change', { value: e.detail.value })
    }
  }
})

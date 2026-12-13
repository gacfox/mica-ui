export interface MicaLocale {
  locale: string;
  emptyText: string;
  loadingText: string;
  searchText: string;
  clearText: string;
  closeText: string;
  collapseText: string;
  expandText: string;
  confirmText: string;
  cancelText: string;
  showPasswordText: string;
  hidePasswordText: string;
  todayText: string;
  messageTitle: string;
  confirmTitle: string;
  copyText: string;
  copiedText: string;
  copyErrorText: string;
  minimizeText: string;
  maximizeText: string;
  restoreText: string;
  pagination: {
    itemsPerPage: string;
    total: (total: number) => string;
  };
}

export const zhCN: MicaLocale = {
  locale: 'zh-CN',
  emptyText: '暂无数据',
  loadingText: '加载中…',
  searchText: '搜索',
  clearText: '清空',
  closeText: '关闭',
  collapseText: '折叠',
  expandText: '展开',
  confirmText: '确定',
  cancelText: '取消',
  showPasswordText: '显示密码',
  hidePasswordText: '隐藏密码',
  todayText: '今天',
  messageTitle: '提示',
  confirmTitle: '确认',
  copyText: '复制',
  copiedText: '已复制',
  copyErrorText: '复制失败',
  minimizeText: '最小化',
  maximizeText: '最大化',
  restoreText: '还原',
  pagination: {
    itemsPerPage: '条/页',
    total: (total) => `共 ${total} 条记录`,
  },
};

export const enUS: MicaLocale = {
  ...zhCN,
  locale: 'en-US',
  emptyText: 'No data',
  loadingText: 'Loading…',
  searchText: 'Search',
  clearText: 'Clear',
  closeText: 'Close',
  collapseText: 'Collapse',
  expandText: 'Expand',
  confirmText: 'OK',
  cancelText: 'Cancel',
  showPasswordText: 'Show password',
  hidePasswordText: 'Hide password',
  todayText: 'Today',
  messageTitle: 'Message',
  confirmTitle: 'Confirm',
  copyText: 'Copy',
  copiedText: 'Copied',
  copyErrorText: 'Copy failed',
  minimizeText: 'Minimize',
  maximizeText: 'Maximize',
  restoreText: 'Restore',
  pagination: {
    itemsPerPage: 'items/page',
    total: (total) => `${total} items`,
  },
};

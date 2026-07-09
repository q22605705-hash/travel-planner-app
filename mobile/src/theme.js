// 大藍本 視覺主題 — 以藍色為主調
export const colors = {
  brand: '#1d5bff',
  brandDark: '#1440c0',
  brandSoft: '#e8f0ff',
  bg: '#ffffff',
  card: '#ffffff',
  surface: '#f5f7fb',
  border: '#eceef3',
  text: '#14181f',
  textSoft: '#6b7280',
  textFaint: '#9aa1ad',
  like: '#ff2e51',
  vip: '#f2a900',
  svip: '#8b5cf6',
  danger: '#e5484d',
}

export const tierMeta = {
  free: { label: '一般會員', color: colors.textSoft, badge: null },
  vip: { label: '藍鑽 VIP', color: colors.vip, badge: 'VIP' },
  svip: { label: '藍鑽 SVIP', color: colors.svip, badge: 'SVIP' },
}

export const categories = ['推薦', '旅遊', '美食', '運動', '攝影', '生活']

export const radius = { sm: 8, md: 12, lg: 16, xl: 22 }

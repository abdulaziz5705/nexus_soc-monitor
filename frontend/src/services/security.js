import api from './api'

export const securityService = {
  getAttackMap: () => api.get('/api/security/attack-map/'),
  getBlockedIps: () => api.get('/api/security/blocked/'),
  blockIp: (ip_address, reason = 'Blocked by analyst from SOC dashboard', severity = 'high') =>
    api.post('/api/security/webhook/block/', {
      ip_address,
      reason,
      severity,
    }),
  unblockIp: (ip_address) =>
    api.post('/api/security/webhook/unblock/', {
      ip_address,
    }),
}
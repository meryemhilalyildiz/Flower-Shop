import { useState, useEffect } from 'react';
import { Users, Shield, Search, Mail, Calendar, Lock, Unlock, Crown, User, RefreshCw, CheckCircle, XCircle } from 'lucide-react';
import { 
  fetchAllUsers, 
  updateUserRole, 
  softDeleteUser, 
  activateUser, 
  fetchUserStats 
} from '../services/adminApi';
import { logActivity } from '../services/activityLogService';
import type { UserProfile, UserStats } from '../types';
import AdminLayout from '../components/admin/AdminLayout';
import StatCard from '../components/admin/StatCard';

interface Props {
  navigate: (route: any) => void;
}

export default function AdminUsersPage({ navigate }: Props) {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState<'all' | 'admin' | 'super_admin' | 'user'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all');
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    loadUsers();
    loadStats();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await fetchAllUsers(100, 0);
      setUsers(data);
    } catch (error) {
      console.error('Kullanıcılar yüklenirken hata:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const data = await fetchUserStats();
      setStats(data);
    } catch (error) {
      console.error('İstatistikler yüklenirken hata:', error);
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);
    const matchesRole = filterRole === 'all' || user.role === filterRole;
    const matchesStatus = filterStatus === 'all' || 
                         (filterStatus === 'active' && user.is_active) ||
                         (filterStatus === 'inactive' && !user.is_active);
    return matchesSearch && matchesRole && matchesStatus;
  });

  const handleRoleChange = async (userId: string, newRole: 'admin' | 'super_admin' | 'user') => {
    setActionLoading(true);
    try {
      console.log('Rol değiştirme başlıyor:', userId, newRole); // Debug
      await updateUserRole(userId, newRole);
      console.log('Rol değiştirme başarılı'); // Debug
      await logActivity({
        action: 'admin_role_changed',
        entity_type: 'user',
        entity_id: userId,
        details: { new_role: newRole },
      });
      await loadUsers();
      await loadStats();
      setShowRoleModal(false);
      setSelectedUser(null);
    } catch (error) {
      console.error('Rol değiştirme hatası:', error);
      alert('Rol değiştirme başarısız oldu: ' + JSON.stringify(error));
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeactivateUser = async (userId: string) => {
    if (!confirm('Bu kullanıcıyı devre dışı bırakmak istediğinizden emin misiniz?')) return;
    
    setActionLoading(true);
    try {
      await softDeleteUser(userId);
      await logActivity({
        action: 'user_updated',
        entity_type: 'user',
        entity_id: userId,
        details: { status: 'deactivated' },
      });
      await loadUsers();
      await loadStats();
    } catch (error) {
      console.error('Kullanıcı devre dışı bırakma hatası:', error);
      alert('İşlem başarısız oldu');
    } finally {
      setActionLoading(false);
    }
  };

  const handleActivateUser = async (userId: string) => {
    setActionLoading(true);
    try {
      await activateUser(userId);
      await logActivity({
        action: 'user_updated',
        entity_type: 'user',
        entity_id: userId,
        details: { status: 'activated' },
      });
      await loadUsers();
      await loadStats();
    } catch (error) {
      console.error('Kullanıcı aktifleştirme hatası:', error);
      alert('İşlem başarısız oldu');
    } finally {
      setActionLoading(false);
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'super_admin':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-700">
            <Crown className="h-3 w-3" />
            Master Admin
          </span>
        );
      case 'admin':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">
            <Shield className="h-3 w-3" />
            Admin
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold bg-sand-100 text-sand-700">
            <User className="h-3 w-3" />
            Kullanıcı
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* İstatistik Kartları */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
          <StatCard
            label="Toplam Kullanıcı"
            value={stats.totalUsers.toString()}
            icon={Users}
            tone="brand"
          />
          <StatCard
            label="Admin"
            value={stats.adminCount.toString()}
            icon={Shield}
            tone="leaf"
          />
          <StatCard
            label="Master Admin"
            value={stats.superAdminCount.toString()}
            icon={Crown}
            tone="brand"
          />
          <StatCard
            label="Aktif"
            value={stats.activeUsers.toString()}
            icon={CheckCircle}
            tone="leaf"
          />
          <StatCard
            label="Pasif"
            value={stats.inactiveUsers.toString()}
            icon={XCircle}
            tone="rose"
          />
        </div>
      )}

      {/* Filtreler ve Arama */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-sand-200 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-sand-400" />
            <input
              type="text"
              placeholder="E-posta veya isim ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-sand-300 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
            />
          </div>
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value as any)}
            className="px-4 py-2 border border-sand-300 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
          >
            <option value="all">Tüm Roller</option>
            <option value="super_admin">Master Admin</option>
            <option value="admin">Admin</option>
            <option value="user">Kullanıcı</option>
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
            className="px-4 py-2 border border-sand-300 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
          >
            <option value="all">Tüm Durumlar</option>
            <option value="active">Aktif</option>
            <option value="inactive">Pasif</option>
          </select>
          <button
            onClick={loadUsers}
            disabled={loading}
            className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-sm font-semibold flex items-center gap-2 transition-all disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Yenile
          </button>
        </div>
      </div>

      {/* Kullanıcı Tablosu */}
      <div className="bg-white rounded-2xl shadow-sm border border-sand-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-sand-50 border-b border-sand-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-sand-600 uppercase tracking-wider">
                  Kullanıcı
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-sand-600 uppercase tracking-wider">
                  Rol
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-sand-600 uppercase tracking-wider">
                  Durum
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-sand-600 uppercase tracking-wider">
                  Kayıt Tarihi
                </th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-sand-600 uppercase tracking-wider">
                  İşlemler
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-200">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-sand-500">
                    <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2" />
                    Yükleniyor...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-sand-500">
                    Kullanıcı bulunamadı
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-sand-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white font-semibold">
                          {user.email[0].toUpperCase()}
                        </div>
                        <div>
                          <div className="font-semibold text-sand-900">{user.email}</div>
                          {user.full_name && (
                            <div className="text-sm text-sand-500">{user.full_name}</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {getRoleBadge(user.role)}
                    </td>
                    <td className="px-6 py-4">
                      {user.is_active ? (
                        <span className="inline-flex items-center gap-1 text-sm text-green-600">
                          <CheckCircle className="h-4 w-4" />
                          Aktif
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-sm text-red-600">
                          <XCircle className="h-4 w-4" />
                          Pasif
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-sand-600">
                      {new Date(user.created_at).toLocaleDateString('tr-TR')}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => {
                            setSelectedUser(user);
                            setShowRoleModal(true);
                          }}
                          className="p-2 text-sand-600 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-all"
                          title="Rol Değiştir"
                        >
                          <Shield className="h-4 w-4" />
                        </button>
                        {user.is_active ? (
                          <button
                            onClick={() => handleDeactivateUser(user.id)}
                            disabled={actionLoading}
                            className="p-2 text-sand-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all disabled:opacity-50"
                            title="Devre Dışı Bırak"
                          >
                            <Lock className="h-4 w-4" />
                          </button>
                        ) : (
                          <button
                            onClick={() => handleActivateUser(user.id)}
                            disabled={actionLoading}
                            className="p-2 text-sand-600 hover:text-green-600 hover:bg-green-50 rounded-lg transition-all disabled:opacity-50"
                            title="Aktifleştir"
                          >
                            <Unlock className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Rol Değiştirme Modal */}
      {showRoleModal && selectedUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-sand-900 mb-4">Rol Değiştir</h3>
            <p className="text-sm text-sand-600 mb-4">
              <strong>{selectedUser.email}</strong> kullanıcısının rolünü değiştirin:
            </p>
            <div className="space-y-3">
              <button
                onClick={() => handleRoleChange(selectedUser.id, 'user')}
                disabled={actionLoading}
                className="w-full p-3 border border-sand-300 rounded-xl text-left hover:bg-sand-50 transition-all disabled:opacity-50"
              >
                <div className="flex items-center gap-3">
                  <User className="h-5 w-5 text-sand-600" />
                  <div>
                    <div className="font-semibold text-sand-900">Kullanıcı</div>
                    <div className="text-xs text-sand-500">Sadece standart erişim</div>
                  </div>
                </div>
              </button>
              <button
                onClick={() => handleRoleChange(selectedUser.id, 'admin')}
                disabled={actionLoading}
                className="w-full p-3 border border-sand-300 rounded-xl text-left hover:bg-sand-50 transition-all disabled:opacity-50"
              >
                <div className="flex items-center gap-3">
                  <Shield className="h-5 w-5 text-blue-600" />
                  <div>
                    <div className="font-semibold text-sand-900">Admin</div>
                    <div className="text-xs text-sand-500">Yönetim paneli erişimi</div>
                  </div>
                </div>
              </button>
              <button
                onClick={() => handleRoleChange(selectedUser.id, 'super_admin')}
                disabled={actionLoading}
                className="w-full p-3 border border-purple-300 rounded-xl text-left hover:bg-purple-50 transition-all disabled:opacity-50"
              >
                <div className="flex items-center gap-3">
                  <Crown className="h-5 w-5 text-purple-600" />
                  <div>
                    <div className="font-semibold text-sand-900">Master Admin</div>
                    <div className="text-xs text-sand-500">Tam yönetim ve kullanıcı kontrolü</div>
                  </div>
                </div>
              </button>
            </div>
            <button
              onClick={() => {
                setShowRoleModal(false);
                setSelectedUser(null);
              }}
              className="mt-4 w-full py-2 border border-sand-300 text-sand-700 rounded-xl font-semibold hover:bg-sand-50 transition-all"
            >
              İptal
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
import { useState, useEffect } from 'react';
import { Activity, Search, Filter, Clock, User, ChevronDown, RefreshCw, Calendar, Download } from 'lucide-react';
import { fetchActivityLogs } from '../services/activityLogService';
import type { ActivityLog, ActivityLogAction } from '../types';
import AdminLayout from '../components/admin/AdminLayout';

interface Props {
  navigate: (route: any) => void;
}

export default function AdminActivityLogsPage({ navigate }: Props) {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterAction, setFilterAction] = useState<ActivityLogAction | 'all'>('all');
  const [filterDate, setFilterDate] = useState<'all' | 'today' | 'week' | 'month'>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const pageSize = 50;

  useEffect(() => {
    loadLogs();
  }, [page, filterAction, filterDate]);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const data = await fetchActivityLogs(pageSize, page * pageSize);
      setLogs(data);
      setTotalCount(data.length); // Basit toplam, gerçek uygulamada count sorgusu gerekir
    } catch (error) {
      console.error('Loglar yüklenirken hata:', error);
    } finally {
      setLoading(false);
    }
  };

  const getActionLabel = (action: ActivityLogAction): string => {
    const labels: Record<ActivityLogAction, string> = {
      login: 'Giriş Yapıldı',
      logout: 'Çıkış Yapıldı',
      order_created: 'Sipariş Oluşturuldu',
      order_updated: 'Sipariş Güncellendi',
      order_cancelled: 'Sipariş İptal Edildi',
      product_created: 'Ürün Oluşturuldu',
      product_updated: 'Ürün Güncellendi',
      product_deleted: 'Ürün Silindi',
      category_created: 'Kategori Oluşturuldu',
      category_updated: 'Kategori Güncellendi',
      category_deleted: 'Kategori Silindi',
      admin_role_changed: 'Admin Rolü Değiştirildi',
      user_created: 'Kullanıcı Oluşturuldu',
      user_updated: 'Kullanıcı Güncellendi',
      user_deleted: 'Kullanıcı Silindi',
      review_created: 'Yorum Oluşturuldu',
      review_approved: 'Yorum Onaylandı',
      review_deleted: 'Yorum Silindi',
      coupon_created: 'Kupon Oluşturuldu',
      coupon_updated: 'Kupon Güncellendi',
      coupon_deleted: 'Kupon Silindi',
      campaign_created: 'Kampanya Oluşturuldu',
      campaign_updated: 'Kampanya Güncellendi',
      campaign_deleted: 'Kampanya Silindi',
      shipping_rule_created: 'Kargo Kuralı Oluşturuldu',
      shipping_rule_updated: 'Kargo Kuralı Güncellendi',
      shipping_rule_deleted: 'Kargo Kuralı Silindi',
      wiki_entry_created: 'Wiki Girdisi Oluşturuldu',
      wiki_entry_updated: 'Wiki Girdisi Güncellendi',
      wiki_entry_deleted: 'Wiki Girdisi Silindi',
      faq_created: 'SSS Oluşturuldu',
      faq_updated: 'SSS Güncellendi',
      faq_deleted: 'SSS Silindi',
    };
    return labels[action] || action;
  };

  const getActionColor = (action: ActivityLogAction): string => {
    const colors: Record<ActivityLogAction, string> = {
      login: 'bg-green-100 text-green-700',
      logout: 'bg-sand-100 text-sand-700',
      order_created: 'bg-blue-100 text-blue-700',
      order_updated: 'bg-yellow-100 text-yellow-700',
      order_cancelled: 'bg-red-100 text-red-700',
      product_created: 'bg-purple-100 text-purple-700',
      product_updated: 'bg-indigo-100 text-indigo-700',
      product_deleted: 'bg-red-100 text-red-700',
      category_created: 'bg-teal-100 text-teal-700',
      category_updated: 'bg-cyan-100 text-cyan-700',
      category_deleted: 'bg-red-100 text-red-700',
      admin_role_changed: 'bg-pink-100 text-pink-700',
      user_created: 'bg-emerald-100 text-emerald-700',
      user_updated: 'bg-amber-100 text-amber-700',
      user_deleted: 'bg-red-100 text-red-700',
      review_created: 'bg-violet-100 text-violet-700',
      review_approved: 'bg-green-100 text-green-700',
      review_deleted: 'bg-red-100 text-red-700',
      coupon_created: 'bg-orange-100 text-orange-700',
      coupon_updated: 'bg-lime-100 text-lime-700',
      coupon_deleted: 'bg-red-100 text-red-700',
      campaign_created: 'bg-rose-100 text-rose-700',
      campaign_updated: 'bg-fuchsia-100 text-fuchsia-700',
      campaign_deleted: 'bg-red-100 text-red-700',
      shipping_rule_created: 'bg-sky-100 text-sky-700',
      shipping_rule_updated: 'bg-slate-100 text-slate-700',
      shipping_rule_deleted: 'bg-red-100 text-red-700',
      wiki_entry_created: 'bg-green-100 text-green-700',
      wiki_entry_updated: 'bg-teal-100 text-teal-700',
      wiki_entry_deleted: 'bg-red-100 text-red-700',
      faq_created: 'bg-blue-100 text-blue-700',
      faq_updated: 'bg-indigo-100 text-indigo-700',
      faq_deleted: 'bg-red-100 text-red-700',
    };
    return colors[action] || 'bg-sand-100 text-sand-700';
  };

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.user_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         log.entity_type?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesAction = filterAction === 'all' || log.action === filterAction;
    
    let matchesDate = true;
    if (filterDate !== 'all') {
      const logDate = new Date(log.created_at);
      const now = new Date();
      
      if (filterDate === 'today') {
        matchesDate = logDate.toDateString() === now.toDateString();
      } else if (filterDate === 'week') {
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        matchesDate = logDate >= weekAgo;
      } else if (filterDate === 'month') {
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        matchesDate = logDate >= monthAgo;
      }
    }
    
    return matchesSearch && matchesAction && matchesDate;
  });

  const handleExport = () => {
    const csvContent = [
      ['Tarih', 'Kullanıcı', 'İşlem', 'Entity', 'Entity ID', 'Detaylar'].join(','),
      ...filteredLogs.map(log => [
        new Date(log.created_at).toLocaleString('tr-TR'),
        log.user_email || 'Bilinmiyor',
        getActionLabel(log.action),
        log.entity_type || '-',
        log.entity_id || '-',
        JSON.stringify(log.details).replace(/,/g, ';')
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `activity-logs-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  return (
    <div className="space-y-6">
      {/* Arama ve Filtreler */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-sand-200 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-sand-400" />
            <input
              type="text"
              placeholder="Kullanıcı, işlem veya entity ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-sand-300 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="px-4 py-2 border border-sand-300 rounded-xl text-sm font-semibold flex items-center gap-2 hover:bg-sand-50 transition-all"
          >
            <Filter className="h-4 w-4" />
            Filtreler
            <ChevronDown className={`h-4 w-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
          </button>
          <button
            onClick={loadLogs}
            disabled={loading}
            className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-sm font-semibold flex items-center gap-2 transition-all disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Yenile
          </button>
          <button
            onClick={handleExport}
            className="px-4 py-2 border border-sand-300 rounded-xl text-sm font-semibold flex items-center gap-2 hover:bg-sand-50 transition-all"
          >
            <Download className="h-4 w-4" />
            Dışa Aktar
          </button>
        </div>

        {showFilters && (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-sand-700 mb-2">İşlem Tipi</label>
              <select
                value={filterAction}
                onChange={(e) => setFilterAction(e.target.value as any)}
                className="w-full px-4 py-2 border border-sand-300 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
              >
                <option value="all">Tüm İşlemler</option>
                <optgroup label="Auth">
                  <option value="login">Giriş</option>
                  <option value="logout">Çıkış</option>
                </optgroup>
                <optgroup label="Siparişler">
                  <option value="order_created">Sipariş Oluşturuldu</option>
                  <option value="order_updated">Sipariş Güncellendi</option>
                  <option value="order_cancelled">Sipariş İptal Edildi</option>
                </optgroup>
                <optgroup label="Ürünler">
                  <option value="product_created">Ürün Oluşturuldu</option>
                  <option value="product_updated">Ürün Güncellendi</option>
                  <option value="product_deleted">Ürün Silindi</option>
                </optgroup>
                <optgroup label="Kullanıcılar">
                  <option value="admin_role_changed">Rol Değişikliği</option>
                  <option value="user_created">Kullanıcı Oluşturuldu</option>
                  <option value="user_updated">Kullanıcı Güncellendi</option>
                  <option value="user_deleted">Kullanıcı Silindi</option>
                </optgroup>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-sand-700 mb-2">Tarih Aralığı</label>
              <select
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value as any)}
                className="w-full px-4 py-2 border border-sand-300 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
              >
                <option value="all">Tüm Zamanlar</option>
                <option value="today">Bugün</option>
                <option value="week">Son 7 Gün</option>
                <option value="month">Son 30 Gün</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Log Tablosu */}
      <div className="bg-white rounded-2xl shadow-sm border border-sand-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-sand-50 border-b border-sand-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-sand-600 uppercase tracking-wider">
                  Tarih
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-sand-600 uppercase tracking-wider">
                  Kullanıcı
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-sand-600 uppercase tracking-wider">
                  İşlem
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-sand-600 uppercase tracking-wider">
                  Entity
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-sand-600 uppercase tracking-wider">
                  Detaylar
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
              ) : filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-sand-500">
                    Log bulunamadı
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-sand-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-sand-600">
                        <Clock className="h-4 w-4" />
                        {new Date(log.created_at).toLocaleString('tr-TR')}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-sand-400" />
                        <span className="text-sm text-sand-900">
                          {log.user_email || 'Bilinmiyor'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold ${getActionColor(log.action)}`}>
                        {getActionLabel(log.action)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-sand-600">
                      {log.entity_type ? (
                        <div>
                          <div className="font-medium">{log.entity_type}</div>
                          {log.entity_id && (
                            <div className="text-xs text-sand-500">ID: {log.entity_id.slice(0, 8)}...</div>
                          )}
                        </div>
                      ) : (
                        '-'
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {Object.keys(log.details).length > 0 ? (
                        <div className="text-xs text-sand-600">
                          <details className="cursor-pointer">
                            <summary className="hover:text-brand-600">Detayları gör</summary>
                            <pre className="mt-2 p-2 bg-sand-50 rounded-lg overflow-x-auto">
                              {JSON.stringify(log.details, null, 2)}
                            </pre>
                          </details>
                        </div>
                      ) : (
                        <span className="text-sm text-sand-400">-</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Sayfalama */}
        {totalCount > pageSize && (
          <div className="px-6 py-4 border-t border-sand-200 flex items-center justify-between">
            <div className="text-sm text-sand-600">
              Toplam {totalCount} kayıt
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage(Math.max(0, page - 1))}
                disabled={page === 0}
                className="px-3 py-1 border border-sand-300 rounded-lg text-sm disabled:opacity-50 hover:bg-sand-50"
              >
                Önceki
              </button>
              <span className="text-sm text-sand-600">
                Sayfa {page + 1}
              </span>
              <button
                onClick={() => setPage(page + 1)}
                disabled={(page + 1) * pageSize >= totalCount}
                className="px-3 py-1 border border-sand-300 rounded-lg text-sm disabled:opacity-50 hover:bg-sand-50"
              >
                Sonraki
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
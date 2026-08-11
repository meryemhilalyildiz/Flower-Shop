import { Home, Package, ShoppingBag, FolderTree, LogOut, Flower2, Truck, BookOpen, Star, Ticket, Edit, Tag, HelpCircle, Users, Activity, Crown } from 'lucide-react';

interface Props {
  currentPage: string;
  navigate: (route: any) => void;
  onSignOut: () => void;
  onClose?: () => void;
  isMasterAdmin?: boolean; // Master admin kontrolü için
}

// AdminSidebar.tsx içindeki menuItems dizisi:
const menuItems = [
  { id: 'admin-dashboard', label: 'Genel Bakış', icon: Home },
  { id: 'admin-products', label: 'Ürünler', icon: Package },
  { id: 'admin-categories', label: 'Kategoriler', icon: FolderTree },
  { id: 'admin-orders', label: 'Siparişler', icon: ShoppingBag },
  { id: 'admin-shipping', label: 'Kargo Yönetimi', icon: Truck },
  { id: 'admin-wiki', label: 'Botanik Wiki', icon: BookOpen },
  { id: 'admin-reviews', label: 'Yorumlar', icon: Star },
  { id: 'admin-coupons', label: 'Kupon Yönetimi', icon: Ticket },
  { id: 'admin-campaigns', label: 'Kampanya Yönetimi', icon: Tag }, // 👈 BURASI EKLENDİ
  { id: 'admin-editor', label: 'Düzenleme', icon: Edit },
  { id: 'admin-faq', label: 'S.S.S Yönetimi', icon: HelpCircle }, // 👈 BURASI EKLENDİ
];

// Master Admin özel menü öğeleri
const masterAdminMenuItems = [
  { id: 'admin-users', label: 'Kullanıcı Yönetimi', icon: Users },
  { id: 'admin-activity-logs', label: 'Activity Logs', icon: Activity },
];

export default function AdminSidebar({ currentPage, navigate, onSignOut, onClose, isMasterAdmin = false }: Props) {
  return (
    <div className="w-64 bg-white border-r border-sand-200 h-screen flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-sand-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-lg">
            <Flower2 className="h-5 w-5 text-white" />
          </div>
          <div>
            <h2 className="font-display font-bold text-sand-900">Flower Shop</h2>
            <p className="text-xs text-sand-500">Yönetim Paneli</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => {
                navigate({ name: item.id as any });
                onClose?.();
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                isActive
                  ? 'bg-brand-50 text-brand-700 border border-brand-200'
                  : 'text-sand-600 hover:bg-sand-50 hover:text-sand-900'
              }`}
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </button>
          );
        })}

        {/* Master Admin Menü Bölümü */}
        {isMasterAdmin && (
          <>
            <div className="pt-4 pb-2">
              <div className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-purple-600 uppercase tracking-wider">
                <Crown className="h-4 w-4" />
                Master Admin
              </div>
            </div>
            {masterAdminMenuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    navigate({ name: item.id as any });
                    onClose?.();
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-purple-50 text-purple-700 border border-purple-200'
                      : 'text-sand-600 hover:bg-purple-50 hover:text-purple-900'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  {item.label}
                </button>
              );
            })}
          </>
        )}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-sand-200">
        <button
          onClick={() => {
            onSignOut();
            onClose?.();
          }}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50 transition-all cursor-pointer"
        >
          <LogOut className="h-5 w-5" />
          Çıkış Yap
        </button>
      </div>
    </div>
  );
}
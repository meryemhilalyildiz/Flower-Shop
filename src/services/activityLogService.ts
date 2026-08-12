import { supabase } from '../supabaseClient';

export type ActivityLogAction = 
  | 'login' 
  | 'logout' 
  | 'order_created' 
  | 'order_updated' 
  | 'order_cancelled' 
  | 'product_created' 
  | 'product_updated' 
  | 'product_deleted' 
  | 'category_created' 
  | 'category_updated' 
  | 'category_deleted' 
  | 'admin_role_changed' 
  | 'user_created' 
  | 'user_updated' 
  | 'user_deleted' 
  | 'review_created' 
  | 'review_approved' 
  | 'review_deleted' 
  | 'coupon_created' 
  | 'coupon_updated' 
  | 'coupon_deleted' 
  | 'campaign_created' 
  | 'campaign_updated' 
  | 'campaign_deleted'
  | 'shipping_rule_created'
  | 'shipping_rule_updated'
  | 'shipping_rule_deleted'
  | 'wiki_entry_created'
  | 'wiki_entry_updated'
  | 'wiki_entry_deleted'
  | 'faq_created'
  | 'faq_updated'
  | 'faq_deleted';

export interface ActivityLog {
  id: string;
  user_id: string | null;
  user_email: string | null;
  action: ActivityLogAction;
  entity_type: string | null;
  entity_id: string | null;
  details: Record<string, any>;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
}

/**
 * Activity log kaydı oluşturur
 */
export async function logActivity(params: {
  action: ActivityLogAction;
  entity_type?: string;
  entity_id?: string;
  details?: Record<string, any>;
  user_id?: string;
  user_email?: string;
  ip_address?: string;
  user_agent?: string;
}): Promise<void> {
  try {
    const { data: { user } } = await supabase.auth.getUser();

    const logData = {
      user_id: params.user_id || user?.id || null,
      user_email: params.user_email || user?.email || null,
      action: params.action,
      entity_type: params.entity_type || null,
      entity_id: params.entity_id || null,
      details: params.details || {},
      ip_address: params.ip_address || null,
      user_agent: params.user_agent || null,
    };

    console.log('🔍 Log çağrısı:', params.action, logData); // Debug

    const { error } = await supabase.from('activity_logs').insert(logData);

    if (error) {
      console.error('❌ Log insert hatası:', error);
    } else {
      console.log('✅ Log başarıyla eklendi');
    }
  } catch (error) {
    console.error('❌ Activity log genel hatası:', error);
    // Log hatası uygulama akışını engellememeli
  }
}

/**
 * Tüm activity logları getir (sadece super_admin)
 */
export async function fetchActivityLogs(limit = 100, offset = 0): Promise<ActivityLog[]> {
  const { data, error } = await supabase
    .from('activity_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) throw error;
  return data || [];
}

/**
 * Belirli bir kullanıcıya ait logları getir
 */
export async function fetchUserActivityLogs(userId: string, limit = 50): Promise<ActivityLog[]> {
  const { data, error } = await supabase
    .from('activity_logs')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data || [];
}

/**
 * Belirli bir entity'ye ait logları getir
 */
export async function fetchEntityActivityLogs(entityType: string, entityId: string, limit = 50): Promise<ActivityLog[]> {
  const { data, error } = await supabase
    .from('activity_logs')
    .select('*')
    .eq('entity_type', entityType)
    .eq('entity_id', entityId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data || [];
}

/**
 * Belirli bir action tipine göre logları getir
 */
export async function fetchActionActivityLogs(action: ActivityLogAction, limit = 50): Promise<ActivityLog[]> {
  const { data, error } = await supabase
    .from('activity_logs')
    .select('*')
    .eq('action', action)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data || [];
}

/**
 * Tarih aralığına göre logları getir
 */
export async function fetchActivityLogsByDateRange(
  startDate: string, 
  endDate: string, 
  limit = 100
): Promise<ActivityLog[]> {
  const { data, error } = await supabase
    .from('activity_logs')
    .select('*')
    .gte('created_at', startDate)
    .lte('created_at', endDate)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data || [];
}
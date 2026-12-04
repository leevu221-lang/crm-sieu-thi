import { BrandConfig, PrintSettings, UserSavedTemplate } from '../types';
import { DEFAULT_BRAND_CONFIG, DEFAULT_PRINT_SETTINGS } from '../constants/brandPresets';

const STORAGE_KEYS = {
  USER_TEMPLATES: 'crm43751_sticker_studio_user_templates_v1',
  BRAND_CONFIG: 'crm43751_sticker_studio_brand_config_v1',
  PRINT_CONFIG: 'crm43751_sticker_studio_print_config_v1',
};

export function loadUserTemplates(): UserSavedTemplate[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER_TEMPLATES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => item && item.id && item.isDefault === false);
  } catch {
    return [];
  }
}

export function saveUserTemplates(templates: UserSavedTemplate[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEYS.USER_TEMPLATES, JSON.stringify(templates));
    return true;
  } catch (err) {
    console.warn('[StickerStudio] Failed to save user templates to localStorage:', err);
    return false;
  }
}

export function loadBrandConfig(fallbackStoreName?: string): BrandConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.BRAND_CONFIG);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_BRAND_CONFIG,
        ...parsed,
        storeName:
          parsed.storeName ||
          (fallbackStoreName && fallbackStoreName !== 'ALL' ? fallbackStoreName : DEFAULT_BRAND_CONFIG.storeName),
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    ...DEFAULT_BRAND_CONFIG,
    storeName:
      fallbackStoreName && fallbackStoreName !== 'ALL' ? fallbackStoreName : DEFAULT_BRAND_CONFIG.storeName,
  };
}

export function saveBrandConfig(config: BrandConfig): void {
  try {
    localStorage.setItem(STORAGE_KEYS.BRAND_CONFIG, JSON.stringify(config));
  } catch (err) {
    console.warn('[StickerStudio] Failed to save brand config:', err);
  }
}

export function loadSavedPrintConfig(): PrintSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PRINT_CONFIG);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...DEFAULT_PRINT_SETTINGS, ...parsed };
    }
  } catch {
    // ignore
  }
  return { ...DEFAULT_PRINT_SETTINGS };
}

export function savePrintConfig(settings: PrintSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.PRINT_CONFIG, JSON.stringify(settings));
  } catch (err) {
    console.warn('[StickerStudio] Failed to save print config:', err);
  }
}

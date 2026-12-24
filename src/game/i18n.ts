import { BoosterType, Language } from './types';

export interface LanguageMeta {
  code: Language;
  nativeName: string;
  dir: 'ltr' | 'rtl';
}

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  { code: 'en', nativeName: 'English', dir: 'ltr' },
  { code: 'tr', nativeName: 'Türkçe', dir: 'ltr' },
  { code: 'es', nativeName: 'Español', dir: 'ltr' },
  { code: 'pt', nativeName: 'Português', dir: 'ltr' },
  { code: 'fr', nativeName: 'Français', dir: 'ltr' },
  { code: 'de', nativeName: 'Deutsch', dir: 'ltr' },
  { code: 'it', nativeName: 'Italiano', dir: 'ltr' },
  { code: 'ru', nativeName: 'Русский', dir: 'ltr' },
  { code: 'ar', nativeName: 'العربية', dir: 'rtl' },
  { code: 'ja', nativeName: '日本語', dir: 'ltr' },
  { code: 'ko', nativeName: '한국어', dir: 'ltr' },
  { code: 'zh', nativeName: '中文', dir: 'ltr' },
];

const SUPPORTED_CODES = new Set<string>(SUPPORTED_LANGUAGES.map((l) => l.code));

export function detectDeviceLanguage(): Language {
  if (typeof navigator === 'undefined') return 'en';
  const candidates =
    Array.isArray(navigator.languages) && navigator.languages.length > 0
      ? navigator.languages
      : [navigator.language];
  for (const tag of candidates) {
    if (!tag) continue;
    const base = tag.toLowerCase().split('-')[0];
    if (SUPPORTED_CODES.has(base)) {
      return base as Language;
    }
  }
  return 'en';
}

export function getLanguageDir(lang: Language): 'ltr' | 'rtl' {
  return SUPPORTED_LANGUAGES.find((l) => l.code === lang)?.dir || 'ltr';
}

export const WORLD_NAMES_TR = [
  'Karamel Vadisi', 'Çam Şeker Ormanı', 'Buzul Fırın', 'Nane Tepeleri', 'Tarçın Kasabası',
  'Gökkuşağı Köprüsü', 'Bal Kovanı Yaylası', 'Yaban Mersini Gölü', 'Kızıl Böğürtlen Bağı', 'Krema Bulutları',
  'Fındık Bahçesi', 'Kar Tanesi Köyü', 'Mürdüm Sarayı', 'Vanilya Feneri', 'Şeftali İskelesi',
  'Zencefil Konağı', 'Limon Terası', 'Yıldız Pastanesi', 'Pudra Dağları', 'Saten Atölye',
  'Bisküvi Kalesi', 'Ahududu Çayırı', 'Kakao Sokağı', 'Papatya Kırları', 'Şurup Şelalesi',
  'Pralin Kıyısı', 'Kestane Meydanı', 'Fıstık Çarşısı', 'Sakız Adası', 'Kremşanti Tepesi',
  'Portakal Bahçesi', 'Karamel Köprü', 'Badem Fırını', 'Böğürtlen Korusu', 'Balbadem Koyu',
  'Kozalak Vadi', 'Karanfil Rıhtımı', 'Karamela Kulesi', 'Pastel Bulvar', 'Marmelat Kenti',
  'Sütlü Çikolata Vadisi', 'Donuk Göl Parkı', 'Fırça Sanat Evi', 'Turuncu Fener', 'Çilek Rüzgarı',
  'Kremalı Zirve', 'Elma Şeker Çarşısı', 'Altın Tepsi', 'Kraliyet Şekerhanesi', 'Sonsuz Fırça Zirvesi',
];

export const WORLD_NAMES_EN = [
  'Caramel Valley', 'Pine Sugar Woods', 'Frost Bakery', 'Mint Hills', 'Cinnamon Town',
  'Rainbow Bridge', 'Honeycomb Plateau', 'Blueberry Lake', 'Berry Vineyard', 'Cream Clouds',
  'Hazelnut Grove', 'Snowflake Village', 'Plum Palace', 'Vanilla Lantern', 'Peach Pier',
  'Gingerbread Manor', 'Lemon Terrace', 'Star Patisserie', 'Powder Peaks', 'Satin Studio',
  'Biscuit Keep', 'Raspberry Meadow', 'Cocoa Lane', 'Daisy Fields', 'Syrup Falls',
  'Praline Coast', 'Chestnut Square', 'Pistachio Market', 'Taffy Island', 'Whipped Ridge',
  'Orange Orchard', 'Toffee Crossing', 'Almond Oven', 'Bramble Woods', 'Honeyed Bay',
  'Pinecone Hollow', 'Clove Harbor', 'Nougat Tower', 'Pastel Avenue', 'Marmalade City',
  'Milk Cocoa Vale', 'Frozen Pond Park', 'Brush Atelier', 'Amber Lantern', 'Berry Breeze',
  'Frosted Summit', 'Candy Apple Fair', 'Golden Tray', 'Royal Confectionery', 'Endless Brush Peak',
];

export function getWorldName(world: number, lang: Language): string {
  const list = lang === 'tr' ? WORLD_NAMES_TR : WORLD_NAMES_EN;
  return list[(world - 1) % list.length];
}

export interface TranslationBundle {
  brand: string;
  tagline: string;
  holidayBanner: string;
  holidayUntil: string;
  holidayDaysLeft: (d: number) => string;
  originalTheme: string;
  holidayTheme: string;
  autoTheme: string;
  playNow: string;
  continueLevel: (n: number) => string;
  levelsMap: string;
  shop: string;
  settings: string;
  dailyReward: string;
  dailyClaimed: string;
  claimReward: string;
  score: string;
  moves: string;
  goal: string;
  goalsIce: string;
  goalsSpecials: string;
  goalsScore: string;
  brushEnergy: string;
  brushReady: string;
  cancelBrush: string;
  levelLabel: (n: number) => string;
  worldLabel: (w: number) => string;
  jumpPlaceholder: string;
  go: string;
  prevWorld: string;
  nextWorld: string;
  back: string;
  close: string;
  free: string;
  unlocked: string;
  locked: string;
  noMovesShuffle: string;
  difficulty: { easy: string; medium: string; hard: string; super: string };
  victory: string;
  victorySub: string;
  defeat: string;
  defeatSub: string;
  nextLevel: string;
  retry: string;
  extraMovesAd: string;
  extraMovesCoins: string;
  rewardCoinsAd: string;
  rewardLifeAd: string;
  adTitle: string;
  adSubtitle: string;
  adSkipIn: (s: number) => string;
  adCloseNow: string;
  adRemoveHint: string;
  adClaimReward: string;
  shopTitle: string;
  shopSub: string;
  shopPreviewNote: string;
  buy: string;
  owned: string;
  unlimited: string;
  sound: string;
  batterySaver: string;
  themeLabel: string;
  languageLabel: string;
  installApp: string;
  installIOS: string;
  iosGuideTitle: string;
  iosGuideBody: string;
  offlineNotice: string;
  resetProgress: string;
  resetConfirm: string;
  googlePlayReady: string;
  totalCleared: string;
  totalStars: string;
  coins: string;
  lives: string;
  nextLifeIn: (m: string) => string;
  howToPlayTitle: string;
  howToPlaySteps: string[];
  boosters: Record<BoosterType, { name: string; desc: string }>;
  products: Record<string, { name: string; desc: string }>;
  noLivesTitle: string;
  noLivesSub: string;
  refillLivesCoins: string;
  purchaseSuccess: (name: string) => string;
  about: string;
  aboutTitle: string;
  aboutVersion: string;
  aboutCredit: string;
  aboutRights: string;
  colorModeLabel: string;
  colorModeAuto: string;
  colorModeLight: string;
  colorModeDark: string;
  nightAutoHint: string;
  rewardedBreakLabel: string;
  toggleOn: string;
  toggleOff: string;
  coinShopTitle: string;
  storePacksTitle: string;
  boosterBundleName: string;
  boosterBundleDesc: string;
  notEnoughCoins: string;
  savePct: (pct: number) => string;
  privacyPolicy: string;
}

const EN_BASE: TranslationBundle = {
  brand: 'Candy Brush',
  tagline: 'Match candies across 5,000 levels.',
  holidayBanner: 'Snowy Holiday',
  holidayUntil: 'Until Jan 7, 2027',
  holidayDaysLeft: (d) => `${d}d`,
  originalTheme: 'Original',
  holidayTheme: 'Snowy Holiday',
  autoTheme: 'Auto (By Date)',
  playNow: 'PLAY',
  continueLevel: (n) => `PLAY · ${n}`,
  levelsMap: 'Levels',
  shop: 'Shop',
  settings: 'Settings',
  dailyReward: 'Gift',
  dailyClaimed: 'Claimed',
  claimReward: '+50',
  score: 'Score',
  moves: 'Moves',
  goal: 'Goal',
  goalsIce: 'Frost',
  goalsSpecials: 'Special',
  goalsScore: 'Score',
  brushEnergy: 'Brush',
  brushReady: 'Tap a tile!',
  cancelBrush: 'Cancel',
  levelLabel: (n) => `Level ${n}`,
  worldLabel: (w) => `World ${w}`,
  jumpPlaceholder: '1–5000',
  go: 'Go',
  prevWorld: 'Prev',
  nextWorld: 'Next',
  back: 'Back',
  close: 'Close',
  free: 'Free',
  unlocked: 'Open',
  locked: 'Locked',
  noMovesShuffle: 'Shuffling...',
  difficulty: { easy: 'Easy', medium: 'Medium', hard: 'Hard', super: 'Master' },
  victory: 'Sweet!',
  victorySub: 'Level cleared!',
  defeat: 'Out of Moves',
  defeatSub: 'Try again or grab +5 moves.',
  nextLevel: 'Next',
  retry: 'Retry',
  extraMovesAd: '+5 Moves (Ad)',
  extraMovesCoins: '+5 Moves (60)',
  rewardCoinsAd: '+50 Coins (Ad)',
  rewardLifeAd: '+1 Life (Ad)',
  adTitle: 'Ad Break',
  adSubtitle: 'Short break keeps Candy Brush free.',
  adSkipIn: (s) => `${s}s`,
  adCloseNow: 'Continue',
  adRemoveHint: 'Remove ads in Shop',
  adClaimReward: 'Claim',
  shopTitle: 'Shop',
  shopSub: 'Boosters, coins & ad-free play.',
  shopPreviewNote: 'Preview mode: purchases apply immediately with a test receipt.',
  buy: 'Buy',
  owned: 'Active',
  unlimited: '∞',
  sound: 'Sound',
  batterySaver: 'Battery Saver',
  themeLabel: 'Theme',
  languageLabel: 'Language',
  installApp: 'Install',
  installIOS: 'Add iOS',
  iosGuideTitle: 'Add to Home Screen',
  iosGuideBody: "Tap Share in Safari, then 'Add to Home Screen'.",
  offlineNotice: 'Offline mode',
  resetProgress: 'Reset Progress',
  resetConfirm: 'Tap to Confirm',
  googlePlayReady: 'PWA Ready',
  totalCleared: 'Cleared',
  totalStars: 'Stars',
  coins: 'Coins',
  lives: 'Lives',
  nextLifeIn: (m) => m,
  howToPlayTitle: 'How to Play',
  howToPlaySteps: [
    'Match 3 candies to clear.',
    '4 = Striped · L/T = Wrapped · 5 = Rainbow Brush.',
    'Swap two specials for a combo sweep.',
    'Charge the Brush meter for a free cross strike.',
  ],
  boosters: {
    hammer: { name: 'Hammer', desc: '1 tile' },
    rowBrush: { name: 'Row Brush', desc: 'Full row' },
    shuffle: { name: 'Shuffle', desc: 'Reset board' },
    rainbow: { name: 'Rainbow', desc: 'Color bomb' },
    extraMoves: { name: '+5 Moves', desc: 'Extra moves' },
  },
  products: {
    coins_250: { name: '250 Coins', desc: 'Starter coin pouch.' },
    coins_750: { name: '750 Coins', desc: 'Value coin chest.' },
    starter_pack: { name: 'Starter Pack', desc: '400 Coins · 3x Hammer · 2x Row · 1x Rainbow' },
    holiday_bundle: { name: 'Holiday Bundle', desc: '1000 Coins · 5x Hammer · 3x Row · 3x Rainbow · 24h ∞' },
    no_ads: { name: 'Remove Ads', desc: 'No post-level ads · +200 Coins' },
    unlimited_lives_24h: { name: '24h Unlimited Lives', desc: 'Play non-stop for 24h.' },
  },
  noLivesTitle: 'Out of Lives',
  noLivesSub: 'Wait, watch an ad, or refill.',
  refillLivesCoins: 'Refill (80 Coins)',
  purchaseSuccess: (name) => `${name} added!`,
  about: 'About',
  aboutTitle: 'About',
  aboutVersion: 'Version 1.0.0',
  aboutCredit: 'Created by Öğretim Görevlisi Bora ÖZ at Culab Studios.',
  aboutRights: '© Culab Studios',
  colorModeLabel: 'Appearance',
  colorModeAuto: 'Auto (Day/Night)',
  colorModeLight: 'Light',
  colorModeDark: 'Dark',
  nightAutoHint: "Auto mode switches to each month's evening scene at dusk.",
  rewardedBreakLabel: 'Rewarded Break',
  toggleOn: 'ON',
  toggleOff: 'OFF',
  coinShopTitle: 'Buy Boosters with Coins',
  storePacksTitle: 'Store Bundles',
  boosterBundleName: 'All-in-One Booster Pack',
  boosterBundleDesc: '1x Mallet · 1x Row Brush · 1x Shuffle · 1x Rainbow',
  notEnoughCoins: 'Not enough coins',
  savePct: (pct) => `-${pct}%`,
  privacyPolicy: 'Privacy Policy',
};

const TR_BUNDLE: TranslationBundle = {
  ...EN_BASE,
  tagline: '5000 bölümlü eşleştirme oyunu.',
  holidayBanner: 'Karlı Yılbaşı',
  holidayUntil: "07.01.2027'ye kadar",
  holidayDaysLeft: (d) => `${d}g`,
  originalTheme: 'Orijinal',
  holidayTheme: 'Karlı Yılbaşı',
  autoTheme: 'Otomatik (Tarih)',
  playNow: 'OYNA',
  continueLevel: (n) => `OYNA · ${n}`,
  levelsMap: 'Bölümler',
  shop: 'Mağaza',
  settings: 'Ayarlar',
  dailyReward: 'Hediye',
  dailyClaimed: 'Alındı',
  score: 'Puan',
  moves: 'Hamle',
  goal: 'Hedef',
  goalsIce: 'Buz',
  goalsSpecials: 'Özel',
  goalsScore: 'Puan',
  brushEnergy: 'Fırça',
  brushReady: 'Hücre seç!',
  cancelBrush: 'İptal',
  levelLabel: (n) => `Bölüm ${n}`,
  worldLabel: (w) => `Bölge ${w}`,
  go: 'Git',
  prevWorld: 'Önceki',
  nextWorld: 'Sonraki',
  back: 'Geri',
  close: 'Kapat',
  free: 'Ücretsiz',
  unlocked: 'Açık',
  locked: 'Kilitli',
  noMovesShuffle: 'Karıştırılıyor...',
  difficulty: { easy: 'Kolay', medium: 'Orta', hard: 'Zor', super: 'Usta' },
  victory: 'Harika!',
  victorySub: 'Bölüm tamamlandı!',
  defeat: 'Hamle Bitti',
  defeatSub: '+5 hamle al veya tekrar dene.',
  nextLevel: 'Sonraki',
  retry: 'Tekrar',
  extraMovesAd: '+5 Hamle (Reklam)',
  extraMovesCoins: '+5 Hamle (60)',
  rewardCoinsAd: '+50 Altın (Reklam)',
  rewardLifeAd: '+1 Can (Reklam)',
  adTitle: 'Kısa Reklam',
  adSubtitle: 'Candy Brush bu destekle ücretsiz kalır.',
  adCloseNow: 'Devam Et',
  adRemoveHint: 'Reklamları mağazadan kaldır',
  adClaimReward: 'Al',
  shopTitle: 'Mağaza',
  shopSub: 'Güçlendirici, altın ve reklamsız mod.',
  shopPreviewNote: 'Önizleme modu: satın alımlar test fişiyle anında eklenir.',
  buy: 'Satın Al',
  owned: 'Aktif',
  sound: 'Ses',
  batterySaver: 'Pil Modu',
  themeLabel: 'Tema',
  languageLabel: 'Dil',
  installApp: 'Yükle',
  installIOS: "iOS'a Ekle",
  iosGuideTitle: 'Ana Ekrana Ekle',
  iosGuideBody: "Safari'de Paylaş → Ana Ekrana Ekle.",
  offlineNotice: 'Çevrimdışı mod',
  resetProgress: 'İlerlemeyi Sıfırla',
  resetConfirm: 'Onayla',
  totalCleared: 'Geçilen',
  totalStars: 'Yıldız',
  coins: 'Altın',
  lives: 'Can',
  howToPlayTitle: 'Nasıl Oynanır',
  howToPlaySteps: [
    '3 şekeri eşleştir ve patlat.',
    '4 = Çizgili · L/T = Paketli · 5 = Gökkuşağı Fırçası.',
    'İki özel şekeri değiştirerek dev kombo yap.',
    'Fırça enerjisi dolunca çapraz darbe kullan.',
  ],
  boosters: {
    hammer: { name: 'Çekiç', desc: '1 hücre' },
    rowBrush: { name: 'Satır Fırça', desc: 'Tüm satır' },
    shuffle: { name: 'Karıştır', desc: 'Yeniler' },
    rainbow: { name: 'Gökkuşağı', desc: 'Renk bombası' },
    extraMoves: { name: '+5 Hamle', desc: 'Ekstra hamle' },
  },
  products: {
    coins_250: { name: '250 Altın', desc: 'Küçük altın kesesi.' },
    coins_750: { name: '750 Altın', desc: 'Avantajlı sandık.' },
    starter_pack: { name: 'Başlangıç Paketi', desc: '400 Altın · 3x Çekiç · 2x Satır · 1x Gökkuşağı' },
    holiday_bundle: { name: 'Yılbaşı Paketi', desc: '1000 Altın · 5x Çekiç · 3x Satır · 3x Gökkuşağı · 24s ∞' },
    no_ads: { name: 'Reklamları Kaldır', desc: 'Reklamsız oyun · +200 Altın' },
    unlimited_lives_24h: { name: '24s Sınırsız Can', desc: 'Beklemeden oyna.' },
  },
  noLivesTitle: 'Can Kalmadı',
  noLivesSub: 'Bekle, reklam izle veya doldur.',
  refillLivesCoins: 'Doldur (80 Altın)',
  purchaseSuccess: (name) => `${name} eklendi!`,
  about: 'Hakkında',
  aboutTitle: 'Hakkında',
  aboutVersion: 'Sürüm 1.0.0',
  aboutCredit: 'Culab stüdyolarında Öğretim Görevlisi Bora ÖZ tarafından oluşturulmuştur.',
  aboutRights: '© Culab Studios',
  colorModeLabel: 'Görünüm Modu',
  colorModeAuto: 'Otomatik (Gündüz/Gece)',
  colorModeLight: 'Aydınlık',
  colorModeDark: 'Koyu',
  nightAutoHint: 'Otomatik modda hava karardığında her ayın akşam teması kendiliğinden açılır.',
  rewardedBreakLabel: 'Ödüllü Mola',
  toggleOn: 'AÇIK',
  toggleOff: 'KAPALI',
  coinShopTitle: 'Altınla Güçlendirici Al',
  storePacksTitle: 'Mağaza Paketleri',
  boosterBundleName: 'Hepsi Bir Arada Güç Paketi',
  boosterBundleDesc: '1x Çekiç · 1x Satır Fırça · 1x Karıştır · 1x Gökkuşağı',
  notEnoughCoins: 'Yetersiz altın',
  savePct: (pct) => `-%${pct}`,
  privacyPolicy: 'Gizlilik Politikası',
};

function makeCompactOverride(partial: Partial<TranslationBundle>): TranslationBundle {
  return { ...EN_BASE, ...partial };
}

export const COPY: Record<Language, TranslationBundle> = {
  en: EN_BASE,
  tr: TR_BUNDLE,
  es: makeCompactOverride({
    playNow: 'JUGAR', continueLevel: (n) => `JUGAR · ${n}`, levelsMap: 'Niveles', shop: 'Tienda',
    settings: 'Ajustes', dailyReward: 'Regalo', dailyClaimed: 'Listo', score: 'Puntos', moves: 'Mov.',
    back: 'Atrás', close: 'Cerrar', go: 'Ir', prevWorld: 'Ant', nextWorld: 'Sig', victory: '¡Genial!',
    defeat: 'Sin movimientos', nextLevel: 'Siguiente', retry: 'Reintentar', sound: 'Sonido',
    themeLabel: 'Tema', languageLabel: 'Idioma', batterySaver: 'Ahorro', levelLabel: (n) => `Nivel ${n}`,
    worldLabel: (w) => `Mundo ${w}`, holidayTheme: 'Navidad Nevada', originalTheme: 'Original', autoTheme: 'Auto',
    noMovesShuffle: 'Mezclando...', installApp: 'Instalar', shopTitle: 'Tienda', adTitle: 'Anuncio',
    adCloseNow: 'Continuar', adClaimReward: 'Recibir', offlineNotice: 'Sin conexión',
  }),
  pt: makeCompactOverride({
    playNow: 'JOGAR', continueLevel: (n) => `JOGAR · ${n}`, levelsMap: 'Níveis', shop: 'Loja',
    settings: 'Ajustes', dailyReward: 'Brinde', dailyClaimed: 'Resgatado', score: 'Pontos', moves: 'Jogadas',
    back: 'Voltar', close: 'Fechar', go: 'Ir', prevWorld: 'Ant', nextWorld: 'Próx', victory: 'Ótimo!',
    defeat: 'Sem jogadas', nextLevel: 'Próximo', retry: 'Repetir', sound: 'Som',
    themeLabel: 'Tema', languageLabel: 'Idioma', batterySaver: 'Economia', levelLabel: (n) => `Nível ${n}`,
    worldLabel: (w) => `Mundo ${w}`, holidayTheme: 'Natal Nevado', originalTheme: 'Original', autoTheme: 'Auto',
    noMovesShuffle: 'Embaralhando...', installApp: 'Instalar', shopTitle: 'Loja', adTitle: 'Anúncio',
    adCloseNow: 'Continuar', adClaimReward: 'Resgatar', offlineNotice: 'Offline',
  }),
  fr: makeCompactOverride({
    playNow: 'JOUER', continueLevel: (n) => `JOUER · ${n}`, levelsMap: 'Niveaux', shop: 'Boutique',
    settings: 'Réglages', dailyReward: 'Cadeau', dailyClaimed: 'Reçu', score: 'Score', moves: 'Coups',
    back: 'Retour', close: 'Fermer', go: 'OK', prevWorld: 'Préc', nextWorld: 'Suiv', victory: 'Bravo !',
    defeat: 'Plus de coups', nextLevel: 'Suivant', retry: 'Rejouer', sound: 'Son',
    themeLabel: 'Thème', languageLabel: 'Langue', batterySaver: 'Éco', levelLabel: (n) => `Niveau ${n}`,
    worldLabel: (w) => `Monde ${w}`, holidayTheme: 'Noël Enneigé', originalTheme: 'Original', autoTheme: 'Auto',
    noMovesShuffle: 'Mélange...', installApp: 'Installer', shopTitle: 'Boutique', adTitle: 'Publicité',
    adCloseNow: 'Continuer', adClaimReward: 'Prendre', offlineNotice: 'Hors ligne',
  }),
  de: makeCompactOverride({
    playNow: 'SPIELEN', continueLevel: (n) => `SPIELEN · ${n}`, levelsMap: 'Level', shop: 'Shop',
    settings: 'Optionen', dailyReward: 'Geschenk', dailyClaimed: 'Erhalten', score: 'Punkte', moves: 'Züge',
    back: 'Zurück', close: 'Schließen', go: 'Los', prevWorld: 'Zur.', nextWorld: 'Weiter', victory: 'Super!',
    defeat: 'Keine Züge', nextLevel: 'Weiter', retry: 'Nochmal', sound: 'Ton',
    themeLabel: 'Thema', languageLabel: 'Sprache', batterySaver: 'Sparmodus', levelLabel: (n) => `Level ${n}`,
    worldLabel: (w) => `Welt ${w}`, holidayTheme: 'Schnee-Weihnacht', originalTheme: 'Original', autoTheme: 'Auto',
    noMovesShuffle: 'Mischen...', installApp: 'Installieren', shopTitle: 'Shop', adTitle: 'Werbung',
    adCloseNow: 'Weiter', adClaimReward: 'Abholen', offlineNotice: 'Offline',
  }),
  it: makeCompactOverride({
    playNow: 'GIOCA', continueLevel: (n) => `GIOCA · ${n}`, levelsMap: 'Livelli', shop: 'Negozio',
    settings: 'Opzioni', dailyReward: 'Regalo', dailyClaimed: 'Preso', score: 'Punti', moves: 'Mosse',
    back: 'Indietro', close: 'Chiudi', go: 'Vai', prevWorld: 'Prec', nextWorld: 'Succ', victory: 'Ottimo!',
    defeat: 'Mosse finite', nextLevel: 'Avanti', retry: 'Riprova', sound: 'Suono',
    themeLabel: 'Tema', languageLabel: 'Lingua', batterySaver: 'Risparmio', levelLabel: (n) => `Livello ${n}`,
    worldLabel: (w) => `Mondo ${w}`, holidayTheme: 'Natale Innevato', originalTheme: 'Originale', autoTheme: 'Auto',
    noMovesShuffle: 'Mescolo...', installApp: 'Installa', shopTitle: 'Negozio', adTitle: 'Annuncio',
    adCloseNow: 'Continua', adClaimReward: 'Prendi', offlineNotice: 'Offline',
  }),
  ru: makeCompactOverride({
    playNow: 'ИГРАТЬ', continueLevel: (n) => `ИГРАТЬ · ${n}`, levelsMap: 'Уровни', shop: 'Магазин',
    settings: 'Настройки', dailyReward: 'Подарок', dailyClaimed: 'Получен', score: 'Очки', moves: 'Ходы',
    back: 'Назад', close: 'Закрыть', go: 'Ок', prevWorld: 'Пред', nextWorld: 'След', victory: 'Отлично!',
    defeat: 'Ходы кончились', nextLevel: 'Дальше', retry: 'Ещё раз', sound: 'Звук',
    themeLabel: 'Тема', languageLabel: 'Язык', batterySaver: 'Эко', levelLabel: (n) => `Уровень ${n}`,
    worldLabel: (w) => `Мир ${w}`, holidayTheme: 'Снежный Новый год', originalTheme: 'Оригинал', autoTheme: 'Авто',
    noMovesShuffle: 'Перемешивание...', installApp: 'Установить', shopTitle: 'Магазин', adTitle: 'Реклама',
    adCloseNow: 'Продолжить', adClaimReward: 'Забрать', offlineNotice: 'Офлайн',
  }),
  ar: makeCompactOverride({
    playNow: 'العب', continueLevel: (n) => `العب · ${n}`, levelsMap: 'المراحل', shop: 'المتجر',
    settings: 'الإعدادات', dailyReward: 'هدية', dailyClaimed: 'تم', score: 'النقاط', moves: 'الحركات',
    back: 'رجوع', close: 'إغلاق', go: 'اذهب', prevWorld: 'السابق', nextWorld: 'التالي', victory: 'رائع!',
    defeat: 'انتهت الحركات', nextLevel: 'التالي', retry: 'إعادة', sound: 'الصوت',
    themeLabel: 'المظهر', languageLabel: 'اللغة', batterySaver: 'توفير البطارية', levelLabel: (n) => `المرحلة ${n}`,
    worldLabel: (w) => `العالم ${w}`, holidayTheme: 'عيد ثلجي', originalTheme: 'الأصلي', autoTheme: 'تلقائي',
    noMovesShuffle: 'جارٍ الخلط...', installApp: 'تثبيت', shopTitle: 'المتجر', adTitle: 'إعلان',
    adCloseNow: 'متابعة', adClaimReward: 'استلام', offlineNotice: 'دون اتصال',
  }),
  ja: makeCompactOverride({
    playNow: 'プレイ', continueLevel: (n) => `プレイ · ${n}`, levelsMap: 'ステージ', shop: 'ショップ',
    settings: '設定', dailyReward: 'ギフト', dailyClaimed: '受取済', score: 'スコア', moves: '残り',
    back: '戻る', close: '閉じる', go: '移動', prevWorld: '前へ', nextWorld: '次へ', victory: 'クリア!',
    defeat: '手数切れ', nextLevel: '次へ', retry: 'やり直す', sound: 'サウンド',
    themeLabel: 'テーマ', languageLabel: '言語', batterySaver: '省電力', levelLabel: (n) => `レベル ${n}`,
    worldLabel: (w) => `ワールド ${w}`, holidayTheme: '雪のホリデー', originalTheme: 'オリジナル', autoTheme: '自動',
    noMovesShuffle: 'シャッフル中...', installApp: 'インストール', shopTitle: 'ショップ', adTitle: '広告',
    adCloseNow: '続ける', adClaimReward: '受け取る', offlineNotice: 'オフライン',
  }),
  ko: makeCompactOverride({
    playNow: '플레이', continueLevel: (n) => `플레이 · ${n}`, levelsMap: '스테이지', shop: '상점',
    settings: '설정', dailyReward: '선물', dailyClaimed: '수령됨', score: '점수', moves: '남은 횟수',
    back: '뒤로', close: '닫기', go: '이동', prevWorld: '이전', nextWorld: '다음', victory: '성공!',
    defeat: '횟수 종료', nextLevel: '다음', retry: '다시 하기', sound: '소리',
    themeLabel: '테마', languageLabel: '언어', batterySaver: '절전 모드', levelLabel: (n) => `레벨 ${n}`,
    worldLabel: (w) => `월드 ${w}`, holidayTheme: '눈 내리는 홀리데이', originalTheme: '오리지널', autoTheme: '자동',
    noMovesShuffle: '섞는 중...', installApp: '설치', shopTitle: '상점', adTitle: '광고',
    adCloseNow: '계속', adClaimReward: '받기', offlineNotice: '오프라인',
  }),
  zh: makeCompactOverride({
    playNow: '开始', continueLevel: (n) => `开始 · ${n}`, levelsMap: '关卡', shop: '商店',
    settings: '设置', dailyReward: '礼物', dailyClaimed: '已领取', score: '分数', moves: '步数',
    back: '返回', close: '关闭', go: '前往', prevWorld: '上一页', nextWorld: '下一页', victory: '太棒了!',
    defeat: '步数用尽', nextLevel: '下一关', retry: '重试', sound: '音效',
    themeLabel: '主题', languageLabel: '语言', batterySaver: '省电模式', levelLabel: (n) => `第 ${n} 关`,
    worldLabel: (w) => `世界 ${w}`, holidayTheme: '雪夜圣诞', originalTheme: '原版', autoTheme: '自动',
    noMovesShuffle: '洗牌中...', installApp: '安装', shopTitle: '商店', adTitle: '广告',
    adCloseNow: '继续', adClaimReward: '领取', offlineNotice: '离线模式',
  }),
};

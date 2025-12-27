export function normalizeDiseaseName(disease: any): string {
  if (!disease) return 'unknown';

  // 1. تحويل للنص الصغير وتنظيف المسافات
  let str = String(disease).toLowerCase().trim();

  // 2. إزالة أي نص بين أقواس (مثل: (black_measles))
  str = str.replace(/\(.*\)/g, '');

  // 3. التعامل مع الـ 3 شرطات ___
  if (str.includes('___')) {
    const parts = str.split('___');
    const plant = parts[0].trim().replace(/[\s_]+/g, '_');
    const condition = parts[1].trim().replace(/[\s_]+/g, '_');

    // إذا كان المرض يبدأ باسم النبات (مثل apple_apple_scab)
    if (condition.startsWith(plant)) {
      str = condition;
    } else {
      str = `${plant}_${condition}`;
    }
  } else {
    // إذا كان نصاً عادياً
    str = str.replace(/[\s_]+/g, '_');
  }

  // 4. التنظيف النهائي:
  // - إزالة كلمة disease أو diseases
  // - إزالة أي شرطات زائدة في النهاية أو البداية
  // - إزالة أي رموز غير الأحرف والشرطة السفلية
  return str
    .replace(/_disease[s]?/g, '') 
    .replace(/[^a-z0-9_]/g, '') // حذف أي رمز ليس حرفاً أو رقماً أو شرطة سفلية
    .replace(/_+/g, '_')       // تحويل الشرطات المتكررة لشرطة واحدة
    .replace(/^_|_$/g, '');    // حذف الشرطة في البداية أو النهاية
}
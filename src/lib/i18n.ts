import { useZad } from "./store";

const ar = {
  connectAccount: "ربط مساعد بحساب زاد", connectionAccess: "يمكن للمساعد قراءة أرصدتك وخزائنك وأهدافك ومعاملاتك المتزامنة فقط.", connectionBoundary: "تبقى صلاحيات حسابك سارية؛ لا يمكن تعديل أموالك عبر هذا الاتصال.", approveConnection: "السماح بالاتصال", denyConnection: "رفض الاتصال", connectionError: "تعذّر إكمال الاتصال. قد يكون الطلب منتهي الصلاحية؛ ابدأ الاتصال مجددًا.", connectionLoading: "جارٍ التحقق من طلب الاتصال", shareProfile: "مشاركة ملفك الشخصي الأساسي", shareEmail: "مشاركة بريدك الإلكتروني", additionalPermission: "إذن إضافي مطلوب",
  appName: "زاد", tagline: "إدارة واعية لأموالك ومواعيدك",
  hello: "مرحبًا", total: "إجمالي الرصيد", ops: "عملية", growth: "تغيّر الرصيد", last7: "آخر 7 أيام", today: "اليوم",
  income: "الدخل", expense: "المصروفات", activity: "المعاملات", vaults: "الخزائن", goals: "الأهداف", reminders: "التذكيرات", settings: "الإعدادات", home: "الرئيسية",
  addIncome: "إضافة دخل", addExpense: "إضافة مصروف", addGoal: "هدف جديد", addReminder: "تذكير جديد", addVault: "خزنة جديدة",
  amount: "المبلغ", note: "ملاحظة", date: "التاريخ", time: "الوقت", vault: "الخزنة", name: "الاسم", reminderTitle: "عنوان التذكير", notFound: "لم نعثر على هذه الصفحة", unexpectedError: "تعذّر إكمال الطلب", retry: "إعادة المحاولة", save: "حفظ", cancel: "إلغاء", add: "إضافة", delete: "حذف", edit: "تعديل",
  splitAuto: "توزيع تلقائي وفق النسب المحددة", toVault: "إيداع في خزنة واحدة",
  allVaults: "الكل — توزيع وفق نسب الخزائن", insufficientAll: "رصيد إحدى الخزائن لا يغطي حصتها. اختر خزنة أخرى أو خفّض المبلغ.",
  installments: "الأقساط", newInstallment: "قسط جديد", monthlyAmount: "مبلغ القسط الشهري", paymentMonths: "عدد أشهر الدفع", firstPaymentMonth: "شهر أول دفعة", paymentDay: "يوم الدفع من الشهر", remindBeforeDays: "التنبيه قبل الموعد (بالأيام)", spendingFrom: "الصرف من", payInstallment: "دفع القسط", confirmPayment: "تأكيد الدفع", installmentPaid: "تم تسجيل دفع القسط", paidInstallments: "الأقساط المدفوعة", paymentHistory: "سجل الدفع", noInstallments: "لا توجد أقساط حتى الآن", totalCommitment: "إجمالي الالتزام", installmentComplete: "اكتمل سداد الأقساط", installmentDue: "موعد سداد القسط", overdue: "متأخر", invalidInstallment: "تحقّق من مبلغ القسط وعدد الأشهر وموعد الدفع؛ لا يمكن تغيير شروط قسط سُجّلت له دفعات.", alreadyPaid: "هذه الدفعة مسجّلة بالفعل أو لم تعد الدفعة التالية.", deleteInstallmentConfirm: "هل تريد حذف خطة الأقساط؟ ستبقى المصروفات المسجّلة دون استرجاع مبالغها.",
  resetCloudConfirm: "سيتم مسح بيانات حسابك المالية والتذكيرات ومزامنة هذا التغيير مع أجهزتك. هل تريد المتابعة؟",
  cloudSync: "المزامنة السحابية", syncing: "جارٍ مزامنة بياناتك", synced: "بياناتك متزامنة", offline: "دون اتصال — تغييراتك محفوظة على الجهاز", syncError: "تعذّرت المزامنة — تغييراتك محفوظة", syncConflict: "تغييرات من جهاز آخر", syncConflictHint: "توجد نسختان مختلفتان. اختر النسخة التي تريد اعتمادها؛ سنحتفظ بالنسخة الأخرى احتياطيًا على هذا الجهاز.", useCloudCopy: "اعتماد النسخة السحابية", keepDeviceCopy: "اعتماد نسخة هذا الجهاز", importGuest: "نقل بيانات الزائر إلى حسابي", importGuestHint: "سيتم استبدال بيانات حسابك ببيانات الزائر المحفوظة على هذا الجهاز. تبقى نسخة الزائر محفوظة. هل تريد المتابعة؟",
  seeAll: "عرض الكل", recent: "أحدث المعاملات", noTx: "لا توجد معاملات حتى الآن", noVaults: "لا توجد خزائن حتى الآن", noGoals: "لا توجد أهداف حتى الآن", noReminders: "لا توجد تذكيرات حتى الآن",
  target: "المبلغ المستهدف", deadline: "تاريخ تحقيق الهدف", fundedFrom: "خزنة التمويل", contribute: "إيداع للهدف", saved: "المبلغ المدّخر", left: "المبلغ المتبقي", reached: "تم تحقيق الهدف 🎉",
  pct: "نسبة التوزيع", pctSum: "إجمالي النسب", mustBe100: "يجب أن يكون إجمالي النسب 100%", normalize: "موازنة النسب إلى 100%",
  repeat: "التكرار", once: "مرة واحدة", daily: "يومياً", weekly: "أسبوعياً", weekdays: "أيام العمل", monthly: "شهرياً", yearly: "سنوياً", interval: "كل فترة مخصصة",
  every: "كل", minutes: "دقائق", hours: "ساعات", days: "أيام", weeks: "أسابيع", months: "أشهر",
  linkedGoal: "الهدف المرتبط", none: "دون ارتباط", snooze: "تأجيل التذكير", min: "د", vibrate: "الاهتزاز", sound: "نغمة التنبيه", enabled: "مفعّل", next: "الموعد القادم",
  done: "تم", notifPerm: "تفعيل الإشعارات", notifOn: "الإشعارات مفعّلة", notifOff: "الإشعارات غير مفعّلة",
  language: "اللغة", gMorning: "صباح الخير", gNoon: "نهارك سعيد", gAfternoon: "مساء الخير", gEvening: "مساء الخير", gNight: "مساء الخير", email: "البريد الإلكتروني", password: "كلمة المرور", signIn: "تسجيل الدخول", createAccount: "إنشاء حساب", noAccount: "ليس لديك حساب؟", haveAccount: "لديك حساب؟", checkEmail: "تم إنشاء الحساب. افتح بريدك واضغط رابط التأكيد ثم سجّل الدخول.", or: "أو", photoSetting: "الصورة الشخصية", useGooglePhoto: "استخدام صورة حساب Google تلقائيًا", uploadPhoto: "اختيار صورة من الجهاز", removePhoto: "إزالة الصورة", authError: "تعذّر تسجيل الدخول. تحقّق من بياناتك وحاول مجددًا.", account: "الحساب", signInGoogle: "المتابعة بحساب Google", signOut: "تسجيل الخروج", profile: "الملف الشخصي", photoOptional: "الصورة الشخصية (اختياري)", choosePhoto: "اختر صورة",  welcome: "مرحباً بك في زاد", signInHint: "سجّل الدخول بالبريد الإلكتروني أو بحساب Google.", skip: "المتابعة بدون حساب", guestMode: "وضع الزائر", guestHint: "بياناتك محفوظة على هذا الجهاز فقط. أنشئ حسابًا في أي وقت للاحتفاظ بها بأمان.", uiFallback: "النصوص تظهر بالإنجليزية لهذه اللغة، والأرقام والتواريخ بصيغتها.", currency: "العملة", yourName: "الاسم الكامل", export: "تصدير نسخة احتياطية", import: "استيراد نسخة احتياطية", reset: "مسح كل البيانات", resetConfirm: "سيتم حذف جميع بياناتك المالية والتذكيرات من هذا الجهاز نهائيًا. هل تريد المتابعة؟",
  insufficient: "رصيد هذه الخزنة غير كافٍ", invalidAmount: "أدخل مبلغًا صحيحًا أكبر من صفر", invalidBackup: "تعذّر استيراد النسخة الاحتياطية. اختر ملفًا صالحًا.", deleted: "تم الحذف", undo: "تراجع", added: "تمت الإضافة",
  essential: "الاحتياجات الأساسية", savings: "الادخار", investment: "الاستثمار", learning: "التعلّم", lifestyle: "الترفيه", giving: "العطاء", emergency: "صندوق الطوارئ",
  thisMonth: "هذا الشهر", spent: "إجمالي المصروفات", earned: "إجمالي الدخل", search: "بحث", all: "الكل", color: "اللون",
  sounds: { default: "افتراضي", gentle: "هادئ", urgent: "عاجل", bell: "جرس" },
};
type Dict = typeof ar;
const en: Dict = {
  connectAccount: "Connect an assistant to Zad", connectionAccess: "The assistant can read only your synced balances, vaults, goals and transactions.", connectionBoundary: "Your account permissions remain in effect; this connection cannot change your money.", approveConnection: "Allow connection", denyConnection: "Deny connection", connectionError: "Unable to complete the connection. The request may have expired; start again.", connectionLoading: "Checking the connection request", shareProfile: "Share your basic profile", shareEmail: "Share your email address", additionalPermission: "Additional permission requested",
  appName: "Zad", tagline: "Mindful money and time management",
  hello: "Hello", total: "Total balance", ops: "transactions", growth: "Balance history", last7: "Last 7 days", today: "Today",
  income: "Income", expense: "Expenses", activity: "Transactions", vaults: "Vaults", goals: "Goals", reminders: "Reminders", settings: "Settings", home: "Home",
  addIncome: "Add income", addExpense: "Add expense", addGoal: "New goal", addReminder: "New reminder", addVault: "New vault",
  amount: "Amount", note: "Note", date: "Date", time: "Time", vault: "Vault", name: "Name", reminderTitle: "Reminder title", notFound: "Page not found", unexpectedError: "Unable to complete your request", retry: "Try again", save: "Save", cancel: "Cancel", add: "Add", delete: "Delete", edit: "Edit",
  splitAuto: "Auto-split across vaults by percentage", toVault: "Into one vault",
  allVaults: "All vaults — by allocation", insufficientAll: "A vault cannot cover its share. Choose another vault or reduce the amount.",
  installments: "Installments", newInstallment: "New installment", monthlyAmount: "Monthly payment", paymentMonths: "Number of payment months", firstPaymentMonth: "First payment month", paymentDay: "Payment day of month", remindBeforeDays: "Days before payment to notify", spendingFrom: "Pay from", payInstallment: "Pay installment", confirmPayment: "Confirm payment", installmentPaid: "Installment payment recorded", paidInstallments: "Payments made", paymentHistory: "Payment history", noInstallments: "No installments yet", totalCommitment: "Total commitment", installmentComplete: "All installments paid", installmentDue: "Installment payment due", overdue: "Overdue", invalidInstallment: "Check the amount, duration and payment date. Terms cannot change after a payment is recorded.", alreadyPaid: "This payment is already recorded or is no longer the next payment.", deleteInstallmentConfirm: "Delete this installment plan? Recorded expenses will remain without refunding their amounts.",
  resetCloudConfirm: "Your account’s financial data and reminders will be erased, and this change will sync to your devices. Continue?",
  cloudSync: "Cloud sync", syncing: "Syncing your data", synced: "Your data is synced", offline: "Offline — changes saved on this device", syncError: "Sync unavailable — changes saved", syncConflict: "Changes from another device", syncConflictHint: "Two different copies exist. Choose which to use; the other copy will be backed up on this device.", useCloudCopy: "Use cloud copy", keepDeviceCopy: "Use this device’s copy", importGuest: "Move guest data to my account", importGuestHint: "This replaces your account data with the guest data saved on this device. The guest copy will remain saved. Continue?",
  seeAll: "View all", recent: "Recent transactions", noTx: "No transactions yet", noVaults: "No vaults yet", noGoals: "No goals yet", noReminders: "No reminders yet",
  target: "Target amount", deadline: "Target date", fundedFrom: "Funding vault", contribute: "Add to goal", saved: "Amount saved", left: "Amount remaining", reached: "Goal achieved 🎉",
  pct: "Allocation", pctSum: "Total allocation", mustBe100: "Total allocation must equal 100%", normalize: "Balance to 100%",
  repeat: "Repeat", once: "Once", daily: "Daily", weekly: "Weekly", weekdays: "Weekdays", monthly: "Monthly", yearly: "Yearly", interval: "Custom interval",
  every: "Every", minutes: "minutes", hours: "hours", days: "days", weeks: "weeks", months: "months",
  linkedGoal: "Linked goal", none: "None", snooze: "Snooze", min: "m", vibrate: "Vibrate", sound: "Sound", enabled: "Enabled", next: "Next",
  done: "Done", notifPerm: "Allow notifications", notifOn: "Notifications on", notifOff: "Notifications blocked",
  language: "Language", gMorning: "Good morning", gNoon: "Good afternoon", gAfternoon: "Good afternoon", gEvening: "Good evening", gNight: "Good evening", email: "Email", password: "Password", signIn: "Sign in", createAccount: "Create account", noAccount: "No account?", haveAccount: "Have an account?", checkEmail: "Account created. Open your email, click the confirmation link, then sign in.", or: "or", photoSetting: "Profile photo", useGooglePhoto: "Use my Google profile photo automatically", uploadPhoto: "Choose a photo", removePhoto: "Remove photo", authError: "Unable to sign in. Check your details and try again.", account: "Account", signInGoogle: "Continue with Google", signOut: "Sign out", profile: "Profile", photoOptional: "Profile photo (optional)", choosePhoto: "Choose photo",  welcome: "Welcome to Zad", signInHint: "Sign in with your email address or Google account.", skip: "Continue without account", guestMode: "Guest mode", guestHint: "Your data stays on this device. Create an account anytime to keep it safe.", uiFallback: "Interface text shows in English for this language; numbers and dates use its format.", currency: "Currency", yourName: "Full name", export: "Export backup", import: "Import backup", reset: "Erase all data", resetConfirm: "All financial data and reminders on this device will be permanently deleted. Continue?",
  insufficient: "This vault has insufficient funds", invalidAmount: "Enter a valid amount greater than zero", invalidBackup: "Unable to import this backup. Choose a valid backup file.", deleted: "Deleted", undo: "Undo", added: "Added",
  essential: "Essential needs", savings: "Savings", investment: "Investment", learning: "Learning", lifestyle: "Leisure", giving: "Giving", emergency: "Emergency fund",
  thisMonth: "This month", spent: "Total expenses", earned: "Total income", search: "Search", all: "All", color: "Color",
  sounds: { default: "Default", gentle: "Gentle", urgent: "Urgent", bell: "Bell" },
};

export const dicts = { ar, en };
export type Lang = string;
const RTL = new Set(["ar","he","fa","ur","ps","yi","ckb","dv","sd","ug","ku"]);
export const isRtl = (l: string) => RTL.has(l.split("-")[0] ?? l);
export const LANG_CODES = "af am ar as az be bg bn bo bs ca ceb ckb co cs cy da de dv el en eo es et eu fa fi fil fj fo fr fy ga gd gl gn gu ha haw he hi hmn hr ht hu hy id ig is it ja jv ka kk km kn ko ku ky la lb lo lt lv mg mi mk ml mn mr ms mt my ne nl no ny om or pa pl ps pt qu ro ru rw sd si sk sl sm sn so sq sr st su sv sw ta te tg th ti tk tl to tr tt ug uk ur uz vi wo xh yi yo zh zu".split(" ");
export function langName(code: string, inLang: string) {
  try { return new Intl.DisplayNames([inLang], { type: "language" }).of(code) ?? code; } catch { return code; }
}
export function nativeName(code: string) { return langName(code, code); }

export function useT() {
  const lang = useZad((s) => s.settings.lang);
  const t = lang === "ar" ? dicts.ar : dicts.en;
  return { t, lang, dir: isRtl(lang) ? "rtl" : "ltr" } as const;
}

export function greetingKey(h = new Date().getHours()) {
  if (h >= 5 && h < 11) return "gMorning" as const;
  if (h >= 11 && h < 14) return "gNoon" as const;
  if (h >= 14 && h < 17) return "gAfternoon" as const;
  if (h >= 17 && h < 21) return "gEvening" as const;
  return "gNight" as const;
}

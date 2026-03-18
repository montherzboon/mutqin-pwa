// بيانات السور (عينة)
const surahs = [
    { id: 1, name: 'الفاتحة', verses: 7, type: 'مكية' },
    { id: 2, name: 'البقرة', verses: 286, type: 'مدنية' },
    { id: 3, name: 'آل عمران', verses: 200, type: 'مدنية' },
    { id: 4, name: 'النساء', verses: 176, type: 'مدنية' },
    { id: 5, name: 'المائدة', verses: 120, type: 'مدنية' },
    { id: 18, name: 'الكهف', verses: 110, type: 'مكية' },
    { id: 36, name: 'يس', verses: 83, type: 'مكية' },
    { id: 55, name: 'الرحمن', verses: 78, type: 'مدنية' },
    { id: 67, name: 'الملك', verses: 30, type: 'مكية' },
    { id: 78, name: 'النبأ', verses: 40, type: 'مكية' },
    { id: 112, name: 'الإخلاص', verses: 4, type: 'مكية' },
    { id: 113, name: 'الفلق', verses: 5, type: 'مكية' },
    { id: 114, name: 'الناس', verses: 6, type: 'مكية' }
];

// قاعدة البيانات المحلية (localStorage)
class LocalDB {
    constructor() {
        this.dbName = 'mutqin_db';
    }

    getData(key) {
        const data = localStorage.getItem(`${this.dbName}_${key}`);
        return data ? JSON.parse(data) : null;
    }

    setData(key, value) {
        localStorage.setItem(`${this.dbName}_${key}`, JSON.stringify(value));
    }

    // الحصول على الآيات المحفوظة
    getMemorizedVerses() {
        return this.getData('memorized') || [];
    }

    // إضافة آية محفوظة
    addMemorizedVerse(surahId, verseNumber) {
        const memorized = this.getMemorizedVerses();
        const verse = {
            surahId,
            verseNumber,
            date: new Date().toISOString(),
            nextReview: this.calculateNextReview(0)
        };
        memorized.push(verse);
        this.setData('memorized', memorized);
        this.updateStats();
    }

    // حساب موعد المراجعة التالي (SM-2 مبسط)
    calculateNextReview(interval) {
        const intervals = [1, 3, 7, 14, 30]; // أيام
        const days = intervals[interval] || 30;
        const date = new Date();
        date.setDate(date.getDate() + days);
        return date.toISOString();
    }

    // تحديث الإحصائيات
    updateStats() {
        const memorized = this.getMemorizedVerses();
        const stats = {
            totalMemorized: memorized.length,
            streakDays: this.calculateStreak(),
            totalReviews: this.getData('totalReviews') || 0
        };
        this.setData('stats', stats);
        this.displayStats();
    }

    // حساب عدد الأيام المتتالية
    calculateStreak() {
        const history = this.getData('history') || [];
        if (history.length === 0) return 0;

        let streak = 0;
        const today = new Date().toDateString();
        
        for (let i = history.length - 1; i >= 0; i--) {
            const date = new Date(history[i]).toDateString();
            const expectedDate = new Date();
            expectedDate.setDate(expectedDate.getDate() - streak);
            
            if (date === expectedDate.toDateString()) {
                streak++;
            } else {
                break;
            }
        }
        
        return streak;
    }

    // تسجيل نشاط اليوم
    recordActivity() {
        const history = this.getData('history') || [];
        const today = new Date().toISOString().split('T')[0];
        
        if (!history.includes(today)) {
            history.push(today);
            this.setData('history', history);
        }
    }

    displayStats() {
        const stats = this.getData('stats') || { totalMemorized: 0, streakDays: 0, totalReviews: 0 };
        document.getElementById('total-memorized').textContent = stats.totalMemorized;
        document.getElementById('streak-days').textContent = stats.streakDays;
        document.getElementById('total-reviews').textContent = stats.totalReviews;
    }
}

// تهيئة التطبيق
const db = new LocalDB();

// عرض قائمة السور
function displaySurahs() {
    const container = document.getElementById('surah-list');
    container.innerHTML = surahs.map(surah => `
        <div class="surah-item" onclick="selectSurah(${surah.id})">
            <h3>${surah.id}. ${surah.name}</h3>
            <p>🔢 ${surah.verses} آية • ${surah.type}</p>
        </div>
    `).join('');
}

// اختيار سورة للحفظ
function selectSurah(surahId) {
    const surah = surahs.find(s => s.id === surahId);
    if (confirm(`هل تريد البدء في حفظ سورة ${surah.name}؟`)) {
        // هنا يمكن إضافة واجهة اختيار الآيات
        db.addMemorizedVerse(surahId, 1);
        db.recordActivity();
        alert(`✅ تم إضافة الآية الأولى من سورة ${surah.name}`);
    }
}

// التبديل بين التبويبات
document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
        const tabName = tab.dataset.tab;
        
        // إزالة active من جميع التبويبات
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        
        // تفعيل التبويب المحدد
        tab.classList.add('active');
        document.getElementById(`${tabName}-tab`).classList.add('active');
    });
});

// تهيئة التطبيق عند التحميل
window.addEventListener('DOMContentLoaded', () => {
    displaySurahs();
    db.displayStats();
    console.log('✅ تطبيق مُتقِن جاهز!');
});

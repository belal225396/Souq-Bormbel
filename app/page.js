
const categories = [
  "🛒 سوبر ماركت",
  "🍔 مطاعم",
  "🥬 خضار وفاكهة",
  "🥖 مخابز وحلويات",
  "🥩 جزارة",
  "💊 صيدليات",
  "👕 ملابس",
  "🏠 أدوات منزلية"
];

export default function Home() {
  return (
    <main dir="rtl">
      <header className="header">
        <h2>🛍️ سوق البرمبل</h2>
        <span>سوق قريتك في مكان واحد</span>
      </header>

      <section className="hero">
        <h1>أهلاً بيك في سوق البرمبل ❤️</h1>
        <p>كل احتياجات بيتك من محلات ومطاعم البرمبل</p>
        <input
          type="search"
          placeholder="بتدور على إيه النهارده؟"
        />
      </section>

      <section className="section">
        <h2>تسوق حسب القسم</h2>
        <div className="categories">
          {categories.map((item) => (
            <div className="category" key={item}>
              {item}
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <h2>محلات البرمبل</h2>
        <div className="empty">
          <h3>قريباً هتلاقي محلات قريتك هنا</h3>
          <p>نعمل على تجهيز السوق لاستقبال التجار والمنتجات.</p>
        </div>
      </section>

      <footer>
        <h3>سوق البرمبل</h3>
        <p>خدمة أهل البرمبل وتسهيل التسوق والتوصيل.</p>
        <p>للتواصل: 01017213181</p>
      </footer>
    </main>
  );
}

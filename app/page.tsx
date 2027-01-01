const categories = [
  ["🎓", "خدمات ثبت‌نام دانشگاه و کنکور", "ثبت‌نام، انتخاب رشته و امور آموزشی"],
  ["🚗", "ثبت‌نام خودرو و طرح‌های فروش", "طرح‌های فروش و پیگیری درخواست"],
  ["🏥", "خدمات تأمین اجتماعی", "امور غیرحضوری و سوابق بیمه"],
  ["🩺", "نوبت‌دهی اینترنتی پزشکان", "نوبت مراکز درمانی و پزشکان"],
  ["🏛️", "خدمات بانکی و دولتی", "فرم‌ها و سامانه‌های خدماتی"],
  ["📝", "ثبت‌نام آزمون‌ها", "آزمون‌های استخدامی و تخصصی"],
  ["🪖", "خدمات نظام وظیفه", "راهنمایی و ثبت درخواست"],
  ["💳", "خدمات مالیاتی", "امور و درخواست‌های مالیاتی"],
  ["💰", "ثبت‌نام وام", "ثبت درخواست و پیگیری تسهیلات"],
  ["⌨️", "تایپ و ویرایش", "تایپ، صفحه‌آرایی و اصلاح متن"],
  ["🖨️", "پرینت و اسکن", "آماده‌سازی و تبدیل اسناد"],
  ["📁", "ترجمه و تبدیل فایل PDF و Word", "تبدیل، ادغام و ویرایش فایل"],
  ["📄", "طراحی رزومه", "ساخت رزومه مرتب و حرفه‌ای"],
  ["🌐", "سایر خدمات اینترنتی", "انجام امور آنلاین و سامانه‌ها"],
];

const popular = [
  ["🎯", "ثبت‌نام آزمون‌ها", "فرآیند ثبت‌نام و بارگذاری مدارک", "ثبت‌نام آزمون‌ها"],
  ["🩺", "نوبت‌دهی اینترنتی", "پیگیری نوبت مراکز و پزشکان", "نوبت‌دهی اینترنتی پزشکان"],
  ["🎓", "امور دانشگاه و کنکور", "ثبت‌نام و خدمات آموزشی", "خدمات ثبت‌نام دانشگاه و کنکور"],
];

const faqs = [
  ["چطور سفارش ثبت کنم؟", "از بخش ثبت سفارش، خدمت را انتخاب کنید، اطلاعات و مدارک لازم را بفرستید و سفارش را ثبت کنید."],
  ["کد پیگیری را از کجا دریافت می‌کنم؟", "پس از ثبت موفق سفارش، کد پیگیری نمایش داده می‌شود. آن را نگه دارید تا بتوانید وضعیت سفارش را ببینید."],
  ["هزینه خدمات چه زمانی مشخص می‌شود؟", "اگر تعرفه خدمت از قبل مشخص نشده باشد، پس از بررسی درخواست، هزینه از طریق وضعیت سفارش به شما اعلام می‌شود."],
  ["چطور مدارک را ارسال کنم؟", "در فرم ثبت سفارش می‌توانید فایل‌های موردنیاز را با فرمت‌های مجاز پیوست کنید."],
];

export default function Home() {
  return (
    <>
      <div className="site-topline">
        <div className="container topline-inner">
          <span>خدمات کافی‌نت، بدون نیاز به مراجعه حضوری</span>
          <a href="tel:09903014996">پشتیبانی تلفنی: ۰۹۹۰۳۰۱۴۹۹۶</a>
        </div>
      </div>

      <header className="site-header">
        <div className="container header-inner">
          <a className="brand-lockup" href="/" aria-label="کافی‌نت عصر نوین">
            <span className="brand-copy"><strong>کافی‌نت عصر نوین</strong><small>خدمات آنلاین و غیرحضوری</small></span>
          </a>
          <nav className="main-nav" aria-label="منوی اصلی">
            <a href="/">صفحه اصلی</a>
            <a href="#services">خدمات</a>
            <a href="#process">مراحل سفارش</a>
            <a href="#popular">خدمات پرطرفدار</a>
            <a href="#faq">سؤالات متداول</a>
          </nav>
          <div className="header-actions">
            <a className="track-link" href="/track">پیگیری سفارش</a>
            <a className="btn" href="/order">ثبت سفارش <span aria-hidden="true">←</span></a>
          </div>
        </div>
      </header>

      <main>
        <section className="container hero-wrap">
          <div className="hero">
            <div className="hero-content">
              <span className="eyebrow"><i /> سریع، آسان و قابل پیگیری</span>
              <h1>تمام خدمات کافی‌نت،<br /><em>آنلاین و آسان</em></h1>
              <p>خدمت موردنظرتان را انتخاب کنید، مدارک را آنلاین بفرستید و بدون مراجعه حضوری سفارش خود را ثبت و پیگیری کنید.</p>
              <div className="hero-actions">
                <a className="btn btn-light" href="/order">ثبت سفارش آنلاین <span>←</span></a>
                <a className="btn btn-outline-light" href="/services">مشاهده خدمات</a>
              </div>
              <div className="hero-trust">
                <span>✓ ثبت درخواست آنلاین</span><span>✓ دریافت کد پیگیری</span><span>✓ پشتیبانی تلفنی</span>
              </div>
            </div>
            <div className="hero-visual" aria-hidden="true">
              <div className="visual-glow" />
              <div className="visual-window">
                <div className="window-dots"><i /><i /><i /></div>
                <div className="window-screen">
                  <strong>درخواست شما ثبت شد</strong>
                  <span>همه‌چیز ساده و آنلاین</span>
                  <div className="screen-progress"><i /></div>
                  <small>در انتظار بررسی</small>
                </div>
              </div>
              <div className="floating-card floating-card-top"><b>✓</b><span>ثبت سفارش آسان</span></div>
              <div className="floating-card floating-card-bottom"><b>⌕</b><span>پیگیری با کد اختصاصی</span></div>
            </div>
          </div>
          <div className="quick-stats">
            <div><b>آنلاین</b><span>ثبت درخواست در هر ساعت</span></div>
            <div><b>مرحله‌به‌مرحله</b><span>پیگیری شفاف سفارش</span></div>
            <div><b>مطمئن</b><span>ارسال مدارک در سامانه</span></div>
          </div>
        </section>

        <section className="container section-block" id="services">
          <div className="section-heading">
            <div><span className="section-kicker">خدمات ما</span><h2>چه خدمتی نیاز دارید؟</h2><p>از میان دسته‌بندی‌های زیر، مسیر مناسب درخواستتان را انتخاب کنید.</p></div>
            <a className="text-link" href="/services">مشاهده همه خدمات <span>←</span></a>
          </div>
          <div className="category-grid">
            {categories.map(([icon, title, description]) => (
              <a className="category-card" href={`/order?category=${encodeURIComponent(title)}`} key={title}>
                <span className="category-icon">{icon}</span>
                <span className="category-title">{title}</span>
                <span className="category-description">{description}</span>
                <span className="category-arrow">←</span>
              </a>
            ))}
          </div>
        </section>

        <section className="popular-section" id="popular">
          <div className="container section-block">
            <div className="section-heading">
              <div><span className="section-kicker">پیشنهادهای پرکاربرد</span><h2>خدمات پرطرفدار</h2><p>برای شروع سریع، از خدمات پرتقاضا استفاده کنید.</p></div>
            </div>
            <div className="popular-grid">
              {popular.map(([icon, title, description, category], index) => (
                <a className="popular-card" href={`/order?category=${encodeURIComponent(category)}`} key={title}>
                  <span className="popular-number">۰{index + 1}</span>
                  <span className="popular-icon">{icon}</span>
                  <strong>{title}</strong>
                  <span>{description}</span>
                  <b>ثبت درخواست <i>←</i></b>
                </a>
              ))}
            </div>
          </div>
        </section>

        <section className="container section-block" id="process">
          <div className="center-heading"><span className="section-kicker">شروع در سه مرحله</span><h2>ثبت سفارش چقدر ساده است؟</h2><p>از انتخاب خدمت تا پیگیری نتیجه، همه مراحل روشن و قابل انجام است.</p></div>
          <div className="process-grid">
            <div className="process-step"><span className="step-number">۰۱</span><div className="process-icon">▤</div><h3>خدمت را انتخاب کنید</h3><p>از فهرست خدمات، گزینه موردنظر خود را انتخاب کنید.</p></div>
            <div className="process-step"><span className="step-number">۰۲</span><div className="process-icon">⇧</div><h3>اطلاعات و مدارک را بفرستید</h3><p>توضیحات سفارش و فایل‌های موردنیاز را ثبت کنید.</p></div>
            <div className="process-step"><span className="step-number">۰۳</span><div className="process-icon">⌕</div><h3>سفارش را پیگیری کنید</h3><p>کد پیگیری را دریافت کنید و از آخرین وضعیت باخبر شوید.</p></div>
          </div>
        </section>

        <section className="container section-block">
          <div className="feature-banner">
            <div><span className="section-kicker">همراه شما در انجام امور آنلاین</span><h2>وقتتان را برای کارهای مهم‌تر نگه دارید.</h2><p>درخواستتان را ثبت کنید تا پس از بررسی، مراحل انجام آن از طریق سامانه پیگیری شود.</p></div>
            <a className="btn" href="/order">همین حالا سفارش بدهید <span>←</span></a>
          </div>
        </section>

        <section className="container section-block faq-section" id="faq">
          <div className="section-heading"><div><span className="section-kicker">پاسخ پرسش‌ها</span><h2>سؤالات متداول</h2><p>پاسخ چند سؤال رایج درباره ثبت و پیگیری سفارش.</p></div></div>
          <div className="faq-list">
            {faqs.map(([question, answer]) => <details className="faq-item" key={question}><summary>{question}<span>＋</span></summary><p>{answer}</p></details>)}
          </div>
        </section>

        <section className="container contact-strip">
          <div><span className="contact-icon">☎</span><div><strong>برای راهنمایی نیاز به پشتیبانی دارید؟</strong><span>با ما تماس بگیرید؛ پاسخ‌گوی شما هستیم.</span></div></div>
          <a href="tel:09903014996">۰۹۹۰۳۰۱۴۹۹۶</a>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-main">
          <div className="footer-about"><a className="brand-lockup footer-brand" href="/"><span className="brand-copy"><strong>کافی‌نت عصر نوین</strong><small>خدمات آنلاین و غیرحضوری</small></span></a><p>تمام خدمات کافی‌نت، آنلاین و آسان. درخواست خود را ثبت کنید و با کد اختصاصی، وضعیت آن را پیگیری کنید.</p></div>
          <div><h3>دسترسی سریع</h3><a href="/">صفحه اصلی</a><a href="/services">فهرست خدمات</a><a href="/order">ثبت سفارش</a><a href="/track">پیگیری سفارش</a></div>
          <div><h3>ارتباط با ما</h3><a href="tel:09903014996">تماس: ۰۹۹۰۳۰۱۴۹۹۶</a><a href="https://wa.me/989903014996">ارتباط در واتساپ</a><a href="https://t.me/mmmm88774411">تلگرام</a><a href="https://eitaa.com/Mm123344">ایتا</a></div>
        </div>
        <div className="container footer-bottom"><span>© کافی‌نت عصر نوین</span><span>تمام حقوق محفوظ است.</span></div>
      </footer>
      <nav className="mobile-action-bar" aria-label="دسترسی سریع"><a href="/services">خدمات</a><a href="/track">پیگیری</a><a href="/order">ثبت سفارش</a></nav>
    </>
  );
}

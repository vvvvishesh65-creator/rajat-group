// Rajat Group Of Industries — Interactive Catalogue, Calculator & RFQ Controller

document.addEventListener('DOMContentLoaded', () => {
  const products = window.RAJAT_PRODUCTS || [];
  const pipeChart = window.RAJAT_PIPE_CHART || [];

  const productsGrid = document.getElementById('productsGrid');
  const categoriesGrid = document.getElementById('categoriesGrid');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const gradeFilter = document.getElementById('gradeFilter');

  const urlParams = new URLSearchParams(window.location.search);
  let activeCategory = urlParams.get('category') || 'all';
  let activeGrade = 'all';

  if (activeCategory !== 'all' && filterBtns.length) {
    filterBtns.forEach((b) => {
      b.classList.toggle('active', b.dataset.category === activeCategory);
    });
  }

  // Render Categories Grid on Home Page (like sspipesvizag-website)
  if (categoriesGrid && window.RAJAT_CATEGORIES) {
    categoriesGrid.innerHTML = window.RAJAT_CATEGORIES.map((c) => `
      <a href="${c.href || `products.html?category=${encodeURIComponent(c.filterKey)}`}" class="cat-card">
        <div class="cat-img-wrap">
          <img src="${c.image}" alt="${c.title}" loading="lazy" />
        </div>
        <div class="cat-body">
          <h3>${c.title}</h3>
          <p>${c.subtitle}</p>
          <span class="cat-meta">${c.count} →</span>
        </div>
      </a>
    `).join('');
  }

  function renderProducts() {
    if (!productsGrid) return;
    const filtered = products.filter((item) => {
      const catMatch = activeCategory === 'all' || item.category === activeCategory;
      const gradeMatch = activeGrade === 'all' || item.grades.includes(activeGrade);
      return catMatch && gradeMatch;
    });

    if (filtered.length === 0) {
      productsGrid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align:center; padding: 40px; background:#fff; border:1px solid #e2e8f0; border-radius:12px;">
          <h3 style="color:#0b1f3a; margin-bottom:6px;">No matching products found</h3>
          <p style="color:#475569; font-size:0.9rem;">Try clearing your material filter or contact us directly for custom sourcing.</p>
        </div>`;
      return;
    }

    productsGrid.innerHTML = filtered.map((p) => `
      <article class="product-card">
        <div class="product-visual">
          <img class="product-visual-bg" src="${p.image || 'assets/prod_pipes.jpg'}" alt="${p.name}" loading="lazy" />
          <span class="product-sec-badge">${p.section}</span>
        </div>
        <div class="product-body">
          <h3 class="product-title">${p.name}</h3>
          <p class="product-summary">${p.summary}</p>
          <div class="product-chips">
            <span class="chip">${p.sizeChip}</span>
            <span class="chip">${p.standardChip}</span>
          </div>
          <div class="product-actions">
            <a href="product.html?id=${p.id}" class="btn btn-primary btn-sm">View Product Page →</a>
            <button type="button" class="btn btn-outline-navy btn-sm view-specs-btn" data-id="${p.id}">Quick Specs</button>
          </div>
        </div>
      </article>
    `).join('');
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeCategory = btn.dataset.category;
      renderProducts();
    });
  });

  if (gradeFilter) {
    gradeFilter.addEventListener('change', (e) => {
      activeGrade = e.target.value;
      renderProducts();
    });
  }

  // Modal logic
  const specModal = document.getElementById('specModal');
  const modalBody = document.getElementById('modalBody');
  const modalClose = document.getElementById('modalClose');

  function openSpecModal(productId) {
    const p = products.find((item) => item.id === productId);
    if (!p || !specModal || !modalBody) return;

    const rows = p.specs.map((row) => `
      <tr>
        <td><strong>${row[0]}</strong></td>
        <td>${row[1]}</td>
        <td>${row[2]}</td>
        <td>${row[3]}</td>
        <td>${row[4]}</td>
      </tr>
    `).join('');

    modalBody.innerHTML = `
      <div style="margin-bottom:16px;">
        <div style="font-size:0.76rem; font-weight:800; color:#0284c7; letter-spacing:1px;">${p.section}</div>
        <h2 id="modalTitle" style="color:#0b1f3a; font-size:1.45rem; margin:4px 0 8px;">${p.name}</h2>
        <p style="color:#475569; font-size:0.92rem;">${p.summary}</p>
      </div>
      <div class="table-scroll" style="margin-bottom:20px;">
        <table class="data-table">
          <thead>
            <tr>
              <th>Item / Type</th>
              <th>Material Grade</th>
              <th>Size Range</th>
              <th>Schedule / Class</th>
              <th>Standard</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <div style="display:flex; justify-content:flex-end; gap:10px; flex-wrap:wrap;">
        <button type="button" class="btn btn-primary btn-sm modal-quote-btn" data-name="${p.name}">Request Quote for ${p.name}</button>
      </div>
    `;

    specModal.classList.add('open');
    specModal.setAttribute('aria-hidden', 'false');
  }

  function closeSpecModal() {
    if (!specModal) return;
    specModal.classList.remove('open');
    specModal.setAttribute('aria-hidden', 'true');
  }

  document.addEventListener('click', (e) => {
    const specBtn = e.target.closest('.view-specs-btn');
    if (specBtn) {
      openSpecModal(specBtn.dataset.id);
      return;
    }

    const enqBtn = e.target.closest('.enquire-btn, .modal-quote-btn');
    if (enqBtn) {
      closeSpecModal();
      prefillRfq(enqBtn.dataset.name);
      return;
    }

    const srvLink = e.target.closest('.service-link');
    if (srvLink) {
      prefillRfq('Consultation / Installation / AMC', srvLink.dataset.service);
      return;
    }

    const blogBtn = e.target.closest('.blog-read-btn');
    if (blogBtn) {
      openBlogModal(blogBtn.dataset.id);
    }
  });

  if (modalClose) modalClose.addEventListener('click', closeSpecModal);
  if (specModal) {
    specModal.addEventListener('click', (e) => {
      if (e.target === specModal) closeSpecModal();
    });
  }

  function prefillRfq(categoryText, serviceNote = '') {
    const rfqCategory = document.getElementById('rfqCategory');
    const rfqDetails = document.getElementById('rfqDetails');
    const contactEl = document.getElementById('contact');
    if (rfqCategory) {
      const opt = Array.from(rfqCategory.options).find((o) =>
        o.text.toLowerCase().includes(categoryText.toLowerCase().split(' ')[0])
      );
      if (opt) rfqCategory.value = opt.value;
    }
    if (rfqDetails && !rfqDetails.value.trim()) {
      rfqDetails.value = serviceNote
        ? `Enquiry regarding: ${serviceNote}. Please share availability and pricing.`
        : `Interested in ${categoryText}. Please share quotation and stock availability.`;
    }
    if (contactEl) contactEl.scrollIntoView({ behavior: 'smooth' });
  }

  // Engineering Hub Tabs
  const techBtns = document.querySelectorAll('.tech-tab-btn');
  const techPanels = document.querySelectorAll('.tech-panel');

  techBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      techBtns.forEach((b) => b.classList.remove('active'));
      techPanels.forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      const target = document.getElementById(btn.dataset.tab);
      if (target) target.classList.add('active');
    });
  });

  // Pipe Weight Calculator & Table
  const calcNps = document.getElementById('calcNps');
  const calcSch = document.getElementById('calcSch');
  const calcGrade = document.getElementById('calcGrade');
  const calcLen = document.getElementById('calcLen');
  const calcWtOut = document.getElementById('calcWtOut');
  const calcTotalOut = document.getElementById('calcTotalOut');
  const pipeChartBody = document.getElementById('pipeChartBody');

  if (calcNps && pipeChart.length) {
    calcNps.innerHTML = pipeChart.map((r, idx) =>
      `<option value="${idx}" ${r.nps === '2"' ? 'selected' : ''}>${r.nps} (DN ${r.dn} • OD ${r.od} mm)</option>`
    ).join('');
  }

  function updateCalculator() {
    if (!calcNps || !pipeChart.length) return;
    const row = pipeChart[Number(calcNps.value) || 0];
    const sch = calcSch.value;
    const factor = Number(calcGrade.value) || 1;
    const len = Math.max(0.1, Number(calcLen.value) || 6);
    const wt = row[sch];

    if (!wt) {
      calcWtOut.textContent = 'N/A';
      calcTotalOut.textContent = '—';
      return;
    }

    const kgPerM = (row.od - wt) * wt * 0.02466 * factor;
    const totalKg = kgPerM * len;

    calcWtOut.textContent = `${wt.toFixed(2)} mm | ${kgPerM.toFixed(2)} kg/m`;
    calcTotalOut.textContent = `${totalKg.toFixed(2)} kg (${len} m)`;
  }

  [calcNps, calcSch, calcGrade, calcLen].forEach((el) => {
    if (el) el.addEventListener('input', updateCalculator);
  });

  if (pipeChartBody && pipeChart.length) {
    const kg = (od, wt) => ((od - wt) * wt * 0.02466).toFixed(2);
    pipeChartBody.innerHTML = pipeChart.map((r) => `
      <tr>
        <td><strong>DN ${r.dn}</strong></td>
        <td>${r.nps}</td>
        <td>${r.od} mm</td>
        <td>${r['10S']} mm (${kg(r.od, r['10S'])} kg/m)</td>
        <td>${r['40S']} mm (${kg(r.od, r['40S'])} kg/m)</td>
        <td>${r['80S']} mm (${kg(r.od, r['80S'])} kg/m)</td>
        <td>${r['160']} mm (${kg(r.od, r['160'])} kg/m)</td>
      </tr>
    `).join('');
  }

  // RFQ Form Submit (Netlify Forms + Instant Feedback)
  const rfqForm = document.getElementById('rfqForm');
  const formToast = document.getElementById('formToast');
  if (rfqForm && formToast && !rfqForm.dataset.productPageBound) {
    rfqForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('rfqName').value.trim();
      const cat = document.getElementById('rfqCategory').value;
      try {
        await fetch('/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams(new FormData(rfqForm)).toString()
        });
      } catch (_) {}
      formToast.textContent = `Thank you, ${name}! Your quote request for "${cat}" has been submitted. Our Raipur team will contact you shortly on +91-9755999878.`;
      rfqForm.reset();
    });
  }

  // Mobile Menu Toggle
  const mobileToggle = document.getElementById('mobileToggle');
  const navMenu = document.getElementById('navMenu');
  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      navMenu.classList.toggle('open');
    });
    navMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => navMenu.classList.remove('open'));
    });
  }

  // Render Blogs
  const blogs = window.RAJAT_BLOGS || [];
  const blogsGrid = document.getElementById('blogsGrid');
  if (blogsGrid && blogs.length) {
    blogsGrid.innerHTML = blogs.map((b) => `
      <article class="blog-card">
        <div class="blog-thumb">
          <img src="${b.image}" alt="${b.title}" loading="lazy" />
          <span class="blog-cat">${b.category}</span>
        </div>
        <div class="blog-body">
          <div class="blog-meta">${b.date} • ${b.readTime}</div>
          <h3 class="blog-title">${b.title}</h3>
          <p class="blog-excerpt">${b.excerpt}</p>
          <button type="button" class="blog-read-btn" data-id="${b.id}">Read Full Article →</button>
        </div>
      </article>
    `).join('');
  }

  function openBlogModal(blogId) {
    const b = blogs.find((item) => item.id === blogId);
    if (!b || !specModal || !modalBody) return;
    modalBody.innerHTML = `
      <div style="margin-bottom:16px;">
        <img src="${b.image}" alt="${b.title}" style="width:100%; height:220px; object-fit:cover; border-radius:10px; margin-bottom:16px;" />
        <div style="font-size:0.76rem; font-weight:800; color:#0284c7; letter-spacing:1px; text-transform:uppercase;">${b.category} • ${b.date} • ${b.readTime}</div>
        <h2 id="modalTitle" style="color:#0b1f3a; font-size:1.4rem; margin:6px 0 12px; line-height:1.3;">${b.title}</h2>
        ${b.content.map((para) => `<p style="color:#334155; font-size:0.94rem; margin-bottom:12px; line-height:1.7;">${para}</p>`).join('')}
      </div>
      <div style="display:flex; justify-content:flex-end; gap:10px; padding-top:8px; border-top:1px solid #e2e8f0;">
        <button type="button" class="btn btn-primary btn-sm modal-quote-btn" data-name="Pipes & Pipe Fittings">Enquire With Our Team</button>
      </div>
    `;
    specModal.classList.add('open');
    specModal.setAttribute('aria-hidden', 'false');
  }

  // FAQ Accordion
  document.querySelectorAll('.faq-q').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const icon = btn.querySelector('.faq-icon');
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach((el) => {
        el.classList.remove('open');
        const ic = el.querySelector('.faq-icon');
        if (ic) ic.textContent = '+';
      });
      if (!isOpen) {
        item.classList.add('open');
        if (icon) icon.textContent = '−';
      }
    });
  });

  // Render Rich 3-Column Footer (Quick Links + SEO Product Guides + Categories)
  const siteFooter = document.getElementById('siteFooter');
  if (siteFooter) {
    const guides = window.RAJAT_GUIDES || {};
    const cats = window.RAJAT_CATEGORIES || [];
    siteFooter.className = 'footer-rich';
    siteFooter.innerHTML = `
      <div class="container">
        <div class="footer-rich-grid">
          <div>
            <div class="footer-col-title">RAJAT GROUP OF INDUSTRIES</div>
            <p style="font-size:0.8rem; color:#94a3b8; margin-bottom:14px;">Est. 10th Feb 2010 • ISO 9001:2015 • MSME • ★ 5.0 Customer Rated</p>
            <a href="mailto:sales@rajatgroups.com" class="footer-pill">✉ sales@rajatgroups.com</a>
            <a href="mailto:info@rajatgroups.com" class="footer-pill">✉ info@rajatgroups.com</a>
            <a href="mailto:rajatgroupofind@gmail.com" class="footer-pill">✉ rajatgroupofind@gmail.com</a>
            <a href="tel:+919755999878" class="footer-pill">📞 +91-9755999878 (Head Office)</a>
            <a href="tel:+919755999313" class="footer-pill">📞 +91-9755999313 • 0771-4084318</a>
            <div class="footer-pill">📍 Shop No 32, Smt. Suraj Devi Shukla Market, Near Hotel Chandra, Station Road, Moudhapara, Raipur, C.G. 492001</div>
            <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:12px;">
              <a href="https://wa.me/919755999878" target="_blank" rel="noopener" class="btn btn-gold btn-sm">WhatsApp</a>
              <a href="assets/Rajat_Group_Product_Catalogue_2026.pdf" download class="btn btn-outline-light btn-sm">PDF Catalogue</a>
            </div>
          </div>

          <div>
            <div class="footer-col-title">Quick Links</div>
            <ul class="footer-list two-col">
              <li><a href="index.html">Home</a></li>
              <li><a href="about.html">About Us</a></li>
              <li><a href="products.html">All Products</a></li>
              <li><a href="index.html#engineering">Weight Calculator</a></li>
              <li><a href="index.html#blogs">Technical Blogs</a></li>
              <li><a href="index.html#faq">FAQ &amp; Coverage</a></li>
              <li><a href="assets/Rajat_Group_Product_Catalogue_2026.pdf" download>2026 Catalogue (PDF)</a></li>
              <li><a href="card.html">Business Card (PDF)</a></li>
              <li><a href="contact.html">Contact / RFQ</a></li>
            </ul>
            <div class="footer-sub-title">Product Guides (Raipur, C.G.)</div>
            <ul class="footer-list two-col">
              ${Object.entries(guides).map(([slug, g]) => `<li><a href="guide.html?slug=${slug}">${g.breadcrumb}</a></li>`).join('')}
            </ul>
          </div>

          <div>
            <div class="footer-col-title">Categories</div>
            <ul class="footer-list two-col">
              ${cats.map((c) => `<li><a href="${c.href || `products.html?category=${encodeURIComponent(c.filterKey)}`}">${c.title}</a></li>`).join('')}
            </ul>
          </div>
        </div>
        <div class="footer-bottom-bar">
          <span>© 2026 - 2027 Rajat Group Of Industries. All Rights Reserved.</span>
          <span>Station Road, Moudhapara, Raipur, Chhattisgarh 492001 • Open 10:00 AM – 10:00 PM</span>
        </div>
      </div>
    `;
  }

  // Render 5-button Mobile Bottom Navigation Bar
  const mobileBar = document.querySelector('.mobile-sticky-bar');
  if (mobileBar) {
    mobileBar.innerHTML = `
      <a href="index.html">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0b1f3a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1V10.5z"/></svg>
        <span>Home</span>
      </a>
      <a href="https://wa.me/919755999878?text=Hello%20Rajat%20Group%20Of%20Industries%20(Raipur)%2C%20I%20would%20like%20to%20enquire." target="_blank" rel="noopener">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#16a34a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
        <span>WhatsApp</span>
      </a>
      <a href="tel:+919755999878">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
        <span>Call</span>
      </a>
      <a href="products.html">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#d97706" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>
        <span>Products</span>
      </a>
      <a href="contact.html">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0b1f3a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
        <span>Contact</span>
      </a>
    `;
  }

  renderProducts();
  updateCalculator();
});

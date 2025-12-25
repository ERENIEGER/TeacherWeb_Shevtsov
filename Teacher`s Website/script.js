// script.js
document.addEventListener('DOMContentLoaded', () => {

  // --- 1. МОБИЛЬНОЕ МЕНЮ ---
  const toggles = document.querySelectorAll('.nav-toggle');
  toggles.forEach(btn => {
    btn.addEventListener('click', () => {
      const header = btn.closest('.site-header');
      const nav = header.querySelector('.nav');
      if (nav) nav.classList.toggle('open');
    });
  });

  // --- 2. ПЛАВНЫЙ СКРОЛЛ ---
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (href.length > 1 && href.startsWith('#')) {
        e.preventDefault();
        const el = document.querySelector(href);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // --- 3. АНИМАЦИЯ ПРИ СКРОЛЛЕ ---
  const reveals = document.querySelectorAll('.reveal, .animated');
  const revealOnScroll = () => {
    const viewport = window.innerHeight;
    reveals.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < viewport - 80) {
        el.classList.add('revealed');
      }
    });
  };

  document.querySelectorAll('.animated').forEach(el => {
    el.classList.add('reveal');
  });

  revealOnScroll();
  window.addEventListener('scroll', revealOnScroll);

  // --- 4. ПОИСК И ФИЛЬТР (МАТЕРИАЛЫ) ---
  const materialsGrid = document.getElementById('materialsGrid');
  const searchInput = document.getElementById('searchMaterials');
  const filterLevel = document.getElementById('filterLevel');

  if (materialsGrid && searchInput && filterLevel) {
    function applyFilter() {
      const query = searchInput.value.trim().toLowerCase();
      const level = filterLevel.value.toLowerCase();
      const cards = materialsGrid.querySelectorAll('.material');

      cards.forEach(card => {
        const title = card.querySelector('h4')?.innerText.toLowerCase() || '';
        const meta = card.querySelector('.muted')?.innerText.toLowerCase() || '';
        const matchesQuery = !query || title.includes(query) || meta.includes(query);
        const matchesLevel = level === 'all' || meta.includes(level);
        card.style.display = (matchesQuery && matchesLevel) ? 'block' : 'none';
      });
    }
    searchInput.addEventListener('input', applyFilter);
    filterLevel.addEventListener('change', applyFilter);
  }

  // --- 5. АДМИН-ПАНЕЛЬ: ВКЛАДКИ ---
  const tabButtons = document.querySelectorAll('.tab-btn');
  const sections = document.querySelectorAll('.admin-section');

  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      tabButtons.forEach(b => b.classList.remove('active'));
      sections.forEach(sec => sec.classList.remove('active'));
      btn.classList.add('active');
      const target = btn.getAttribute('data-tab');
      const targetSection = document.getElementById(target);
      if (targetSection) targetSection.classList.add('active');
    });
  });

  // --- 6. АДМИН-ПАНЕЛЬ: ИМИТАЦИЯ ФОРМ ---
  const addMaterialForm = document.getElementById('addMaterialForm');
  const materialsTable = document.getElementById('materialsTable')?.querySelector('tbody');

  if (addMaterialForm) {
    addMaterialForm.addEventListener('submit', e => {
      e.preventDefault();
      const title = document.getElementById('materialTitle').value;
      const desc = document.getElementById('materialDesc').value;
      const file = document.getElementById('materialFile').files[0]?.name || '—';
      const date = new Date().toLocaleDateString();

      if (materialsTable) {
        materialsTable.innerHTML += `<tr><td>${title}</td><td>${desc}</td><td>${file}</td><td>${date}</td><td><button class="btn small ghost">Ред.</button></td></tr>`;
      }
      addMaterialForm.reset();
      alert('Материал добавлен (имитация).');
    });
  }

  // --- 7. ПЕРЕКЛЮЧЕНИЕ ТЕМЫ (DARK MODE) ---
  const themeToggle = document.getElementById('themeToggle');
  const html = document.documentElement;
  const themeIcon = document.getElementById('themeIcon');

  const setTheme = (theme) => {
    html.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    if (themeIcon) {
      themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
    }
  };

  const savedTheme = localStorage.getItem('theme');
  const systemPrefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  let initialTheme = savedTheme || (systemPrefersDark ? 'dark' : 'light');
  setTheme(initialTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const currentTheme = html.getAttribute('data-theme') || 'light';
      setTheme(currentTheme === 'light' ? 'dark' : 'light');
    });
  }

  // ======================================================
  // --- 8. КОНТАКТНАЯ ФОРМА (EmailJS) ---
  // ======================================================

  // ВНИМАНИЕ: Замените "YOUR_PUBLIC_KEY" на ваш реальный ключ из EmailJS (меню Account -> API Keys)
  // Ошибка 400 на вашем скриншоте возникает из-за отсутствия этой строки или неверного ключа.
  emailjs.init("vpNvegQ53lsWR7aNr"); 

  const contactForm = document.getElementById('contactForm');
  const statusDiv = document.getElementById('formStatus');
  const submitBtn = document.getElementById('submitBtn');

  if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
      e.preventDefault();

      submitBtn.disabled = true;
      const originalBtnText = submitBtn.innerText;
      submitBtn.innerText = 'Отправка...';

      const templateParams = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        message: document.getElementById('message').value
      };

      // ID взяты с ваших скриншотов
      const serviceID = 'service_j8luxci'; 
      const templateID = 'template_lw5qjq5';

      emailjs.send(serviceID, templateID, templateParams)
        .then(() => {
          showFormStatus('✅ Сообщение успешно отправлено!', true);
          contactForm.reset();
        })
        .catch((error) => {
          showFormStatus('❌ Ошибка при отправке. Проверьте консоль.', false);
          console.error('EmailJS Error:', error);
        })
        .finally(() => {
          submitBtn.disabled = false;
          submitBtn.innerText = originalBtnText;
        });
    });
  }

  // ИСПРАВЛЕННАЯ ФУНКЦИЯ (убрана ошибка ts(1005))
  function showFormStatus(text, isSuccess) {
    if (!statusDiv) return;
    
    statusDiv.innerText = text;
    statusDiv.style.display = 'block';
    
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    
    // Динамические стили
    statusDiv.style.backgroundColor = isSuccess 
      ? (isDark ? '#1b4332' : '#d4edda') 
      : (isDark ? '#431b1b' : '#f8d7da');
      
    statusDiv.style.color = isSuccess 
      ? (isDark ? '#8fce00' : '#155724') 
      : (isDark ? '#ff8e8e' : '#721c24');
      
    // Правильный синтаксис для границы
    statusDiv.style.border = `1px solid ${isSuccess ? '#28a745' : '#dc3545'}`;
    statusDiv.style.padding = '12px';
    statusDiv.style.borderRadius = '8px';
    statusDiv.style.marginTop = '15px';

    setTimeout(() => {
      statusDiv.style.display = 'none';
    }, 5000);
  }

});
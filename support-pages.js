document.addEventListener('DOMContentLoaded', () => {
  const search = document.getElementById('faqSearch');
  if (!search) return;
  const items = [...document.querySelectorAll('[data-faq-item]')];
  const groups = [...document.querySelectorAll('.faq-group')];
  const empty = document.getElementById('faqEmpty');
  search.addEventListener('input', () => {
    const query = search.value.trim().toLowerCase();
    let visible = 0;
    items.forEach(item => {
      const match = !query || item.textContent.toLowerCase().includes(query);
      item.hidden = !match;
      if (match) visible++;
    });
    groups.forEach(group => {
      group.hidden = !group.querySelector('[data-faq-item]:not([hidden])');
    });
    empty.style.display = visible ? 'none' : 'block';
  });
});

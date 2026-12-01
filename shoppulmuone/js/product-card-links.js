/* 상품 카드의 이미지나 이름을 클릭하면 해당 상품 상세 페이지로 이동합니다. */
document.addEventListener('DOMContentLoaded', () => {
 const selector = '.best-product, .best-card, .recommend-card, .recommend-product, .new-card, .new-list-card, .brand-product, .daily-main-best-card, .new-product-card';
 const actions = '.recommend-actions,.best-actions,.best-product-actions,.new-product-actions';
 let selectedCard = null;
 let pointerType = '';
 const touchDevice = matchMedia('(hover:none), (pointer:coarse)');
 const clearSelection = () => {
  selectedCard?.classList.remove('is-touch-selected');
  selectedCard = null;
 };
 // Use actual pointer type on hybrid devices, keeping mouse behavior intact.
 document.addEventListener('pointerdown', event => {
  pointerType = event.pointerType;
  if(pointerType === 'touch' || pointerType === 'pen') document.body.classList.add('product-touch-mode');
  else if(pointerType === 'mouse' && !touchDevice.matches) {
   document.body.classList.remove('product-touch-mode');
   clearSelection();
  }
 }, true);
 if(touchDevice.matches) document.body.classList.add('product-touch-mode');
 touchDevice.addEventListener('change', () => {
  clearSelection();
  document.body.classList.toggle('product-touch-mode', touchDevice.matches);
 });
 window.addEventListener('pageshow', clearSelection);
 const getText = (card, names) => {
  for (const name of names) {
   const el = card.querySelector(name);
   if (el && el.textContent.trim()) return el.textContent.trim();
  }
  return '';
 };
 document.addEventListener('click', event => {
  const card = event.target.closest(selector);
  if (!card) {clearSelection();return;}
  if(event.target.closest('button, a, input, select, textarea, '+actions)) return;
  const isTouch = event.detail !== 0 && (event.pointerType === 'touch' || event.pointerType === 'pen' || pointerType === 'touch' || pointerType === 'pen' || (touchDevice.matches && pointerType !== 'mouse'));
  if(isTouch && !card.matches('.new-section .new-card') && card.querySelector(actions) && selectedCard !== card){
   event.preventDefault();
   clearSelection();
   selectedCard=card;
   card.classList.add('is-touch-selected');
   return;
  }
  clearSelection();
  const name = getText(card,['.best-product-info h3','.best-info h3','.recommend-name','.new-product-info h4','.new-product-info h3','.new-list-info h3','h3','h4']);
  if (!name) return;
  const brand = getText(card,['.best-product-brand','.best-brand','.recommend-brand','.new-product-brand','.new-list-brand']);
  const priceEl = card.querySelector('.best-product-price, .best-price, .recommend-price, .new-product-price, .new-list-price, .best-card-price');
  const strong = priceEl?.querySelector('strong');
  const price = (strong?.textContent || priceEl?.textContent || '').match(/[\d,]+\s*원/)?.[0] || '';
  const discount = (priceEl?.textContent || '').match(/\d{1,2}%/)?.[0] || '';
  const original = card.querySelector('.original-price, .regular-price, .before-price, del, s')?.textContent?.trim() || '';
  const delivery = getText(card,['.best-product-delivery','.best-delivery','.recommend-delivery','.new-product-delivery','.new-list-delivery']);
  // NEW 카드의 첫 번째 이미지는 광고용이므로, 하단 상품 썸네일을 우선 사용합니다.
  const imgEl = card.matches('.new-card')
   ? card.querySelector('.new-card-bottom .new-product-image')
   : card.querySelector('.best-product-media > img, .best-image > img, .recommend-image > img, .brand-product-image > img, .new-product-image, .new-list-image img, .daily-main-best-image > img, img');
  const image = imgEl?.getAttribute('src')?.split('/').pop()?.split('?')[0] || '';
  const params = new URLSearchParams({name,brand,price,discount,original,delivery,image});
  if(card.dataset.summary) params.set("summary",card.dataset.summary);
  if (card.closest('.daily-page .daily-product-grid')) params.set('daily', '1');
  window.location.href = 'product-detail.html?' + params.toString();
 });
 document.querySelectorAll(selector).forEach(card => {
   if (!card.querySelector('h3, h4')) return;
   card.style.cursor = 'pointer';
   card.tabIndex = card.tabIndex < 0 ? 0 : card.tabIndex;
   card.setAttribute('role','link');
   card.setAttribute('aria-label', (card.querySelector('.recommend-name, h3, h4')?.textContent || '상품') + ' 상세 보기');
 });
 document.addEventListener('keydown', event => {
   if (event.key !== 'Enter' && event.key !== ' ') return;
   const card = event.target.closest(selector);
   if (!card || event.target !== card) return;
   event.preventDefault();
   card.click();
 });
});
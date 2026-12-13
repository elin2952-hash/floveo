const items = [
  {id:'hoodie', name:'Hoodie', description:'보라색 후드와 앞주머니가 달린 줄무늬 후디', tags:'후드티 후드 티셔츠 상의 스트라이프'},
  {id:'outerwear', name:'Outerwear', description:'브라운 퍼로 후드를 두른 네이비 아우터', tags:'패딩 파카 점퍼 재킷 외투 자켓'},
  {id:'shoes', name:'Shoes', description:'리본을 묶은 갈색 퍼 부츠', tags:'신발 슈즈 부츠 boots'}
];
const select = selector => document.querySelector(selector);
const dialog = select('dialog');
const panel = select('#panel');
const bag = new Map();
const photo = item => `<img src="./assets/${item.id}.png" alt="${item.description}">`;
select('.wardrobe').innerHTML = items.map((item,index) => `
  <button class="category" data-item="${item.id}">
    ${photo(item)}
    <span>0${index+1}<strong>${item.name}</strong><small>SHOP NOW</small></span>
  </button>`).join('');
select('.catalog').innerHTML = items.map(item => `
  <button class="product" data-item="${item.id}">${photo(item)}<span>${item.name}</span></button>`).join('');

// Cut-paper lettering with a small, repeatable tilt.
for (const element of document.querySelectorAll('h1, nav a, .category strong, .explore, #collection h2')) {
  const letters = element.tagName === 'H1' ? element.innerHTML.replace('<br>', '\n') : element.textContent;
  element.setAttribute('aria-label', letters.replace(/\n/g, ' '));
  element.replaceChildren();
  [...letters].forEach((char,index) => {
    if (char === '\n') return element.append(document.createElement('br'));
    if (char === ' ') return element.append(' ');
    const span = document.createElement('span');
    span.className = 'cut-letter';
    span.textContent = char;
    span.style.transform = `rotate(${[-3,3,-5,-2,5][index%5]}deg)`;
    element.append(span);
  });
}
function openPanel(title,html) {
  select('#heading').textContent = title;
  panel.innerHTML = html;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  select('#close').focus();
}
function detail(item) {
  openPanel(item.name,`<img class="detail" src="./assets/${item.id}.png" alt="${item.description}">
    <p>${item.description}</p><button class="action" id="add">ADD TO BAG</button>`);
  select('#add').onclick = () => {
    bag.set(item,(bag.get(item)||0)+1);
    showBag();
  };
}
function showBag() {
  const total = [...bag.values()].reduce((sum,n)=>sum+n,0);
  select('#count').textContent = total ? ' ('+total+')' : '';
  openPanel('Bag',bag.size ? [...bag].map(([item,quantity])=>`
    <div class="row">${photo(item)}<span>${item.name} × ${quantity}</span>
      <button data-remove="${item.id}" aria-label="${item.name} 삭제">삭제</button></div>`).join('')
    : '<p>장바구니가 비어 있어요.</p>');
}
function showSearch() {
  openPanel('Search','<input type="search" placeholder="상품명 또는 카테고리" aria-label="상품 검색"><div id="results" aria-live="polite"></div>');
  const input = panel.querySelector('input');
  function update() {
    const query = input.value.trim().toLowerCase();
    const matches = items.filter(item =>
      [item.id,item.description,item.tags].join(' ').includes(query));
    select('#results').innerHTML = matches.map(item=>`
      <button data-item="${item.id}" class="row">${photo(item)}<span>${item.name}</span></button>`).join('')
      || '<p>검색 결과가 없어요.</p>';
  }
  input.oninput = update;
  update();
  input.focus();
}
select('#search').onclick = showSearch;
select('#bag').onclick = showBag;
select('#close').onclick = () => dialog.close();
document.addEventListener('click',event => {
  const button = event.target.closest('[data-item],[data-remove]');
  if (!button) return;
  const item = items.find(product => product.id === (button.dataset.item || button.dataset.remove));
  if (button.dataset.remove) {
    bag.delete(item);
    showBag();
  } else detail(item);
});

const catalogue={"1": {"name": "Cloud Nine Oversized", "price": 2999, "image": "https://i.pinimg.com/736x/9a/99/5d/9a995dc1f858e1c072a0fa008f8de768.jpg", "stock": 45}, "2": {"name": "Tokyo Nights Oversized", "price": 3499, "image": "https://i.pinimg.com/1200x/d8/8e/bd/d88ebd1accab7bde7caf80b2c7334533.jpg", "stock": 30}, "3": {"name": "Y2K Baggy Drop", "price": 3999, "image": "https://i.pinimg.com/736x/ce/d6/ec/ced6ec4d47f3aece8bdf6783fb290154.jpg", "stock": 25}, "4": {"name": "Essential White Tee", "price": 1999, "image": "https://i.pinimg.com/1200x/48/9f/23/489f2362006dc393f4995d45e5e60dcf.jpg", "stock": 80}, "5": {"name": "Soft Beige Basic", "price": 2499, "image": "https://i.pinimg.com/736x/4e/4e/54/4e4e541c07a9c7df07280f466ac55970.jpg", "stock": 60}, "6": {"name": "Slate Grey Muscle", "price": 2299, "image": "https://i.pinimg.com/1200x/7e/46/c8/7e46c86f536ac4200af25f7f911569ba.jpg", "stock": 40}, "7": {"name": "Glitch Art Tee", "price": 4499, "image": "https://i.pinimg.com/736x/09/e9/7a/09e97addfc70f48e100088c0c80f65cf.jpg", "stock": 20}, "8": {"name": "Retro Flame Print", "price": 3999, "image": "https://i.pinimg.com/1200x/20/d2/de/20d2de2ad51a999556c223e0c05c09fb.jpg", "stock": 35}, "9": {"name": "Pixel Smiley Drop", "price": 4299, "image": "https://i.pinimg.com/736x/fc/c6/f9/fcc6f9da7adee8439916010fcdc45741.jpg", "stock": 28}};
// ============================================
// DRIP ZONE — Cart & UI JavaScript
// ============================================

// ── TOAST ──────────────────────────────────
function showToast(message, type = 'success') {
  const existing = document.querySelector('.toast.show');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = `${type === 'success' ? '✅' : '❌'} ${message}`;
  document.body.appendChild(toast);

  requestAnimationFrame(() => requestAnimationFrame(() => toast.classList.add('show')));
  setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 400); }, 3000);
}

// ── SIZE SELECTOR ───────────────────────────
function initSizeSelector() {
  const btns = document.querySelectorAll('.size-btn');
  if (!btns.length) return;
  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      document.getElementById('selectedSize').value = btn.dataset.size;
    });
  });
}

// ── QUANTITY SELECTOR (product page) ────────
function initQtySelector() {
  const plus    = document.getElementById('qtyPlus');
  const minus   = document.getElementById('qtyMinus');
  const display = document.getElementById('qtyDisplay');
  const hidden  = document.getElementById('selectedQty');
  if (!plus) return;
  let qty = 1;
  plus.addEventListener('click',  () => { if (qty < 10) { qty++; display.value = qty; hidden.value = qty; } });
  minus.addEventListener('click', () => { if (qty > 1)  { qty--; display.value = qty; hidden.value = qty; } });
}

// ── AJAX ADD TO CART ─────────────────────────
function initAddToCart() {
  const form = document.getElementById('addToCartForm');
  if (!form) return;

  form.addEventListener('submit', async function(e) {
    e.preventDefault();

    const size = document.getElementById('selectedSize').value;
    if (!size) {
      showToast('Please select a size!', 'error');
      const sel = document.querySelector('.size-selector');
      sel.scrollIntoView({ behavior: 'smooth', block: 'center' });
      sel.style.outline = '2px solid var(--accent2)';
      setTimeout(() => { sel.style.outline = ''; }, 2000);
      return;
    }

    const productId = form.querySelector('[name="product_id"]').value;
    const qty       = document.getElementById('selectedQty').value;
    const btn       = form.querySelector('.add-to-cart-btn');

    btn.disabled    = true;
    btn.textContent = '⏳ Adding...';

    try {
      const data = addLine(productId,size,+qty);
      if (data.success) {
        updateCartBadge(data.cart_count);
        showToast('🛒 ' + data.message);
        btn.textContent = '✅ ADDED!';
        setTimeout(() => { btn.disabled = false; btn.textContent = '🛒 ADD TO CART'; }, 1500);
      } else {
        showToast(data.message || 'Something went wrong.', 'error');
        btn.disabled = false;
        btn.textContent = '🛒 ADD TO CART';
      }
    } catch (err) {
      showToast('Network error — please try again.', 'error');
      btn.disabled = false;
      btn.textContent = '🛒 ADD TO CART';
    }
  });
}

// ── AJAX REMOVE CART ITEM ────────────────────
function updateCartBadge(count) {
  document.querySelectorAll('.cart-count').forEach(el => {
    el.textContent = count;
    el.style.transform = 'scale(1.5)';
    setTimeout(() => { el.style.transform = 'scale(1)'; }, 200);
  });
}

function initCategoryFilter() {
  document.querySelectorAll('.product-card').forEach((card, i) => {
    card.style.opacity   = '0';
    card.style.transform = 'translateY(20px)';
    setTimeout(() => {
      card.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
      card.style.opacity    = '1';
      card.style.transform  = 'translateY(0)';
    }, i * 80);
  });
}

// ── CHECKOUT VALIDATION ──────────────────────
const db=JSON.parse(sessionStorage.getItem('drip:demo')||'{"items":[],"sold":{},"orders":0}');
const count=()=>db.items.reduce((s,x)=>s+x.qty,0);
const available=id=>catalogue[id].stock-(db.sold[id]||0)-db.items.filter(x=>x.id===id).reduce((s,x)=>s+x.qty,0);
function save(){sessionStorage.setItem('drip:demo',JSON.stringify(db));updateCartBadge(count())}
function addLine(id,size,qty){
 const x=db.items.find(y=>y.id===id&&y.size===size);
 if(!Number.isInteger(qty)||qty<1||qty>available(id)||qty+(x?.qty||0)>10)return {success:false,message:'Stock limit or maximum of 10 per size reached.'};
 if(x)x.qty+=qty;else db.items.push({id,size,qty});
 save();return {success:true,cart_count:count(),message:'Added to your cart.'}
}
const basket=document.querySelector('#basket'),empty=basket?.innerHTML;
const price=n=>(n/100).toFixed(2)+' TND';
function draw(){
 updateCartBadge(count());
 if(!basket)return;
 if(!count()){basket.innerHTML=empty;return}
 let subtotal=0;
 const rows=db.items.map((x,i)=>{
 const p=catalogue[x.id];subtotal+=x.qty*p.price;
 return '<div class="cart-item"><img class="cart-item-img" src="'+p.image+'" alt=""><div><a class="cart-item-name" href="'+x.id+'.html">'+p.name+'</a><p style="margin:12px 0">Size '+x.size+'</p><div class="qty-selector"><button class="qty-btn" data-i="'+i+'" data-step="-1">−</button><span class="qty-display">'+x.qty+'</span><button class="qty-btn" data-i="'+i+'" data-step="1">+</button></div><div class="cart-item-price">'+price(x.qty*p.price)+'</div></div><button class="remove-btn" data-i="'+i+'" data-step="0" aria-label="Remove">✕</button></div>'
 }).join('');
 const delivery=subtotal>=30000?0:3000;
 basket.innerHTML='<div class="cart-layout"><div class="cart-items">'+rows+'</div><div class="cart-summary"><h2 class="summary-title">Order summary</h2><p class="summary-row">Items <b>'+price(subtotal)+'</b></p><p class="summary-row">Delivery <b>'+price(delivery)+'</b></p><p class="summary-row">Total <b>'+price(subtotal+delivery)+'</b></p><p style="margin:20px 0">Demo · Cash on delivery. No payment or shipment.</p><button class="add-to-cart-btn" id="order">Simulate checkout →</button></div></div>'
}
basket?.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.id==='order'){
 for(const x of db.items)db.sold[x.id]=(db.sold[x.id]||0)+x.qty;
 db.orders++;db.items=[];save();
 basket.innerHTML='<div class="empty-state"><h3>Demo order #'+db.orders+' confirmed</h3><p style="margin:20px">No payment was taken.</p><a class="cart-btn" href="index.html">Continue shopping</a></div>';return
 }
 const i=+b.dataset.i,x=db.items[i],step=+b.dataset.step;
 if(!step||x.qty+step===0)db.items.splice(i,1);
 else if(step<0||available(x.id)>0&&x.qty<10)x.qty+=step;
 else return showToast('Stock or quantity limit reached.','error');
 save();draw()
});
initSizeSelector();initQtySelector();initAddToCart();initCategoryFilter();draw();
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});

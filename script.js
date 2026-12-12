
const prices = {10:35,25:81.25,50:149.50,100:250};
const discounts = {1:0,3:.05,6:.10,12:.15};

// Illustrative display rate only; not a live exchange rate.
const planningPhpRate = 58;

let selectedMonths = 1;
let selectedCurrency = 'USD';

const $ = id => document.getElementById(id);

const money = value => selectedCurrency === 'PHP'
  ? new Intl.NumberFormat('en-PH',{
      style:'currency',
      currency:'PHP',
      maximumFractionDigits:0
    }).format(value * planningPhpRate)
  : new Intl.NumberFormat('en-US',{
      style:'currency',
      currency:'USD'
    }).format(value);

function recalc(){
  const gb = Number($('package').value);
  const months = Number($('duration').value);
  const base = prices[gb] * months;
  const discount = base * discounts[months];
  const fee = 1;
  const total = base - discount + fee;

  document.querySelectorAll('[data-price]').forEach(el=>{
    const cardGb = Number(el.closest('.plan-card').dataset.gb);
    el.textContent = money(prices[cardGb]);
  });

  $('subtotal').textContent = money(base);
  $('discount').textContent = discount ? '−' + money(discount) : money(0);
  $('fee').textContent = money(fee);
  $('total').textContent = money(total);

  $('currency-note').textContent = selectedCurrency === 'PHP'
    ? 'PHP display uses an illustrative ₱58 per USD rate. Final conversion must use the live rate at payment.'
    : 'USD display. A $1 processing fee is added per order.';

  $('payment').value = selectedCurrency === 'PHP'
    ? 'GCash'
    : ($('payment').value === 'GCash' ? 'Wise' : $('payment').value);
}

document.querySelectorAll('.billing').forEach(button=>{
  button.addEventListener('click',()=>{
    document.querySelectorAll('.billing').forEach(b=>b.classList.remove('active'));
    button.classList.add('active');
    selectedMonths = Number(button.dataset.months);
    $('duration').value = String(selectedMonths);
    recalc();
  });
});

document.querySelectorAll('.choose-plan').forEach(button=>{
  button.addEventListener('click',()=>{
    $('package').value = button.dataset.gb;
    $('checkout').scrollIntoView({behavior:'smooth'});
    recalc();
  });
});

['package','duration','currency','payment','country'].forEach(id=>{
  $(id).addEventListener('change',()=>{
    if(id === 'duration'){
      selectedMonths = Number($('duration').value);
      document.querySelectorAll('.billing').forEach(b=>
        b.classList.toggle('active',Number(b.dataset.months) === selectedMonths)
      );
    }

    if(id === 'country'){
      selectedCurrency = $('country').value === 'philippines' ? 'PHP' : 'USD';
      $('currency').value = selectedCurrency;
    }

    if(id === 'currency'){
      selectedCurrency = $('currency').value;
    }

    recalc();
  });
});

// Order summary handler removed; button links to Telegram support.

$('year').textContent = new Date().getFullYear();
recalc();

// Payment panel connection fix
const paymentMethods = {
  GCash: {
    title: 'GCash Payment',
    description: 'GCash payment instructions. Contact support for verified details.',
    network: 'PHP · GCash'
  },
  Wise: {
    title: 'Wise Payment',
    description: 'Wise payment instructions. Contact support for verified details.',
    network: 'USD · Wise'
  },
  BTC: {
    title: 'Bitcoin Payment',
    description: 'Bitcoin payment instructions. Contact support for verified details.',
    network: 'BTC · Bitcoin network'
  },
  'USDT (SOL)': {
    title: 'USDT Payment',
    description: 'USDT payment instructions. Solana network only.',
    network: 'USDT · Solana'
  }
};

function refreshPaymentPanel() {
  const selector = document.getElementById('payment');
  const title = document.getElementById('paymentTitle');
  const description = document.getElementById('paymentDescription');
  const network = document.getElementById('paymentNetwork');

  if (!selector || !title || !description || !network) return;

  const info = paymentMethods[selector.value];
  if (!info) return;

  title.textContent = info.title;
  description.textContent = info.description;
  network.textContent = info.network;
}

document.getElementById('payment')?.addEventListener('change', refreshPaymentPanel);
refreshPaymentPanel();

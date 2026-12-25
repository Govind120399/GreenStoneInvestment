
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contact-form');
  const messageDiv = document.getElementById('form-message');
  const investmentType = document.getElementById('investmentType');
  const investmentAmount = document.getElementById('investmentAmount');
  /* -----------------------------
     Investment Amount Options
  ----------------------------- */
  const lumpSumOptions = [
    {
      value: '1-5-lakh',
      text: '₹1 Lakh - ₹5 Lakh'
    },
    {
      value: '5-10-lakh',
      text: '₹5 Lakh - ₹10 Lakh'
    },
    {
      value: '10-15-lakh',
      text: '₹10 Lakh - ₹15 Lakh'
    },
    {
      value: '15-20-lakh',
      text: '₹15 Lakh - ₹20 Lakh'
    },
    {
      value: '20-lakh-plus',
      text: '₹20 Lakh & Above'
    }
  ];
  const sipOptions = [
    {
      value: '100-10000',
      text: '₹100 - ₹10,000 per month'
    },
    {
      value: '10000-20000',
      text: '₹10,000 - ₹20,000 per month'
    },
    {
      value: '20000-30000',
      text: '₹20,000 - ₹30,000 per month'
    },
    {
      value: '30000-50000',
      text: '₹30,000 - ₹50,000 per month'
    },
    {
      value: '50000-plus',
      text: '₹50,000 & Above per month'
    }
  ];
  /* -----------------------------
     Change Amount Based On Type
  ----------------------------- */
  investmentType.addEventListener('change', () => {
    investmentAmount.innerHTML =
      '<option value="">Select investment amount</option>';
    let options = [];
    if (investmentType.value === 'sip') {
      options = sipOptions;
    }
    if (investmentType.value === 'lump-sum') {
      options = lumpSumOptions;
    }
    if (!investmentType.value) {
      investmentAmount.innerHTML =
        '<option value="">Select investment type first</option>';
      investmentAmount.disabled = true;
      return;
    }
    options.forEach(optionData => {
      const option = document.createElement('option');
      option.value = optionData.value;
      option.textContent = optionData.text;
      investmentAmount.appendChild(option);
    });
    investmentAmount.disabled = false;
  });
  /* -----------------------------
     Form Submit
  ----------------------------- */
const discussionDate = document.getElementById('discussionDate');
const today = new Date();
const year = today.getFullYear();
const month = String(today.getMonth() + 1).padStart(2, '0');
const day = String(today.getDate()).padStart(2, '0');
discussionDate.min = `${year}-${month}-${day}`;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const submit = form.querySelector('button[type=submit]');
    submit.disabled = true;
    messageDiv.textContent = 'Sending your request…';
    try {
      const response = await fetch('/api/sendEmail', {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify(Object.fromEntries(new FormData(form)))
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to send your request.');
      messageDiv.textContent = 'Thank you. Your request has been sent.';
      form.reset();
      investmentType.dispatchEvent(new Event('change'));
      if (typeof gtag === 'function') {
      gtag('event', 'conversion', {
          'send_to': 'AW-17507319271/YJajCI-9s40bEOf7kZxB',
          'value': 1.0,
          'currency': 'INR'
      });
          }
    } catch (error) {
      messageDiv.textContent = error instanceof SyntaxError ? 'Email is unavailable. Please contact us by phone.' : error.message;
    } finally {
      submit.disabled = false;
    }
  });
});

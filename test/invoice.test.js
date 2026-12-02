const test = require('node:test');
const assert = require('node:assert/strict');

const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function line(name, price, qty, hsn, gstRate) {
  return { name, price, qty, hsn, gstRate };
}

function calculate(items, coupon) {
  const order = { items, coupon };
  return {
    invoice: invoice.computeInvoiceFigures(order),
    checkout: pricing.computeTotals(items, coupon)
  };
}

test('CURRENT BEHAVIOUR: order #1001 invoice uses full-price 5% and 12% GST with no coupon', () => {
  const items = [
    line('5% slab item', 140, 2, '1006', 5),
    line('12% slab item', 165, 2, '0405', 12)
  ];
  const { invoice: actual, checkout } = calculate(items, '');

  assert.deepEqual(actual, {
    subtotal: 610,
    discount: 0,
    tax: 53.6,
    cgst: 26.8,
    sgst: 26.8,
    total: 663.6,
    rows: [
      { name: '5% slab item', sku: '-', hsn: '1006', qty: 2, price: 140, gstPercent: 5, line: 280, lineTax: 14 },
      { name: '12% slab item', sku: '-', hsn: '0405', qty: 2, price: 165, gstPercent: 12, line: 330, lineTax: 39.6 }
    ]
  });
  assert.equal(checkout.tax, 53.6);
  assert.equal(checkout.total, 663.6);
});

test('order #1002 invoice uses checkout discount and post-discount GST', () => {
  const items = [
    line('Indrayani Basmati Rice 5kg', 640, 1, '1006', 5),
    line('Cold-Pressed Sunflower Oil 1L', 190, 2, '1512', 5)
  ];
  const { invoice: actual, checkout } = calculate(items, 'SAVE10');

  assert.deepEqual(actual, {
    subtotal: 1020,
    discount: 102,
    tax: 45.9,
    cgst: 22.95,
    sgst: 22.95,
    total: 963.9,
    rows: [
      { name: 'Indrayani Basmati Rice 5kg', sku: '-', hsn: '1006', qty: 1, price: 640, gstPercent: 5, line: 640, lineTax: 28.8 },
      { name: 'Cold-Pressed Sunflower Oil 1L', sku: '-', hsn: '1512', qty: 2, price: 190, gstPercent: 5, line: 380, lineTax: 17.1 }
    ]
  });
  assert.equal(checkout.discount, 102);
  assert.equal(checkout.tax, 45.9);
  assert.equal(checkout.total, 963.9);
});

test('order #1004 invoice uses HSN slab and checkout capped discount', () => {
  const items = [
    line('Cold-Pressed Groundnut Oil 5L', 1120, 2, '1508', 5)
  ];
  const { invoice: actual, checkout } = calculate(items, 'SAVE10');

  assert.deepEqual(actual, {
    subtotal: 2240,
    discount: 150,
    tax: 104.5,
    cgst: 52.25,
    sgst: 52.25,
    total: 2194.5,
    rows: [
      { name: 'Cold-Pressed Groundnut Oil 5L', sku: '-', hsn: '1508', qty: 2, price: 1120, gstPercent: 5, line: 2240, lineTax: 104.5 }
    ]
  });
  assert.equal(checkout.discount, 150);
  assert.equal(checkout.tax, 104.5);
  assert.equal(checkout.total, 2194.5);
});

test('CURRENT BEHAVIOUR: order #1008 all-18% lines with no coupon match checkout totals', () => {
  const items = [
    line('Assam CTC Masala Chai 250g', 140, 1, '0902', 18),
    line('Kokum Sherbet Concentrate 750ml', 180, 2, '2106', 18)
  ];
  const { invoice: actual, checkout } = calculate(items, '');

  assert.deepEqual(actual, {
    subtotal: 500,
    discount: 0,
    tax: 90,
    cgst: 45,
    sgst: 45,
    total: 590,
    rows: [
      { name: 'Assam CTC Masala Chai 250g', sku: '-', hsn: '0902', qty: 1, price: 140, gstPercent: 18, line: 140, lineTax: 25.2 },
      { name: 'Kokum Sherbet Concentrate 750ml', sku: '-', hsn: '2106', qty: 2, price: 180, gstPercent: 18, line: 360, lineTax: 64.8 }
    ]
  });
  assert.equal(checkout.discount, 0);
  assert.equal(checkout.tax, 90);
  assert.equal(checkout.total, 590);
});

test('invoice matches checkout HSN slabs and capped coupon before tax', () => {
  const items = [
    line('Cold-Pressed Groundnut Oil 5L', 1120, 1, '1508'),
    line('A2 Gir Cow Ghee 500ml', 450, 3, '0405')
  ];
  const order = { items, coupon: 'SAVE10' };
  const actual = invoice.computeInvoiceFigures(order);
  const checkout = pricing.computeTotals(items, 'SAVE10');

  assert.equal(checkout.subtotal, 2470);
  assert.equal(checkout.discount, 150);
  assert.equal(checkout.tax, 204.76);
  assert.equal(checkout.total, 2524.76);
  assert.equal(actual.subtotal, checkout.subtotal);
  assert.equal(actual.discount, checkout.discount);
  assert.equal(actual.tax, checkout.tax);
  assert.equal(actual.cgst, checkout.cgst);
  assert.equal(actual.sgst, checkout.sgst);
  assert.equal(actual.total, checkout.total);
  assert.deepEqual(actual.rows.map(({ hsn, gstPercent, line, lineTax }) => ({ hsn, gstPercent, line, lineTax })), [
    { hsn: '1508', gstPercent: 5, line: 1120, lineTax: 52.6 },
    { hsn: '0405', gstPercent: 12, line: 1350, lineTax: 152.16 }
  ]);
});

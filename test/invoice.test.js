const test = require('node:test');
const assert = require('node:assert/strict');

const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function line(id, name, hsn, price, qty, gstRate) {
  return { id, name, hsn, price, qty, gstRate };
}

function summarizeInvoice(order) {
  const figures = invoice.computeInvoiceFigures(order);
  return {
    subtotal: figures.subtotal,
    discount: figures.discount,
    tax: figures.tax,
    cgst: figures.cgst,
    sgst: figures.sgst,
    total: figures.total,
    rows: figures.rows.map(({ hsn, gstPercent, lineTax }) => ({ hsn, gstPercent, lineTax }))
  };
}

function summarizePricing(order) {
  const figures = pricing.computeTotals(order.items, order.coupon);
  return {
    subtotal: figures.subtotal,
    discount: figures.discount,
    tax: figures.tax,
    cgst: figures.cgst,
    sgst: figures.sgst,
    total: figures.total,
    lines: figures.lines.map(({ hsn, gstPercent, tax }) => ({ hsn, gstPercent, tax }))
  };
}

test('invoice matches checkout for a capped SAVE10 order using its HSN slab', () => {
  const order = {
    id: 1004,
    coupon: 'SAVE10',
    items: [line(5, 'Cold-Pressed Groundnut Oil 5L', '1508', 1120, 2)]
  };

  assert.deepEqual(summarizeInvoice(order), {
    subtotal: 2240,
    discount: 150,
    tax: 104.5,
    cgst: 52.25,
    sgst: 52.25,
    total: 2194.5,
    rows: [{ hsn: '1508', gstPercent: 5, lineTax: 104.5 }]
  });
  assert.deepEqual(summarizePricing(order), {
    subtotal: 2240,
    discount: 150,
    tax: 104.5,
    cgst: 52.25,
    sgst: 52.25,
    total: 2194.5,
    lines: [{ hsn: '1508', gstPercent: 5, tax: 104.5 }]
  });
});

test('CURRENT BEHAVIOUR: order #1001 with 5% and 12% items and no coupon', () => {
  const order = {
    id: 1001,
    coupon: '',
    items: [
      line(1, 'Indrayani Basmati Rice 5kg', '1006', 640, 1, 5),
      line(6, 'A2 Gir Cow Ghee 500ml', '0405', 450, 2, 12)
    ]
  };

  assert.deepEqual(summarizeInvoice(order), {
    subtotal: 1540,
    discount: 0,
    tax: 140,
    cgst: 70,
    sgst: 70,
    total: 1680,
    rows: [
      { hsn: '1006', gstPercent: 5, lineTax: 32 },
      { hsn: '0405', gstPercent: 12, lineTax: 108 }
    ]
  });
  assert.deepEqual(summarizePricing(order), {
    subtotal: 1540,
    discount: 0,
    tax: 140,
    cgst: 70,
    sgst: 70,
    total: 1680,
    lines: [
      { hsn: '1006', gstPercent: 5, tax: 32 },
      { hsn: '0405', gstPercent: 12, tax: 108 }
    ]
  });
});

test('invoice matches checkout for order #1002 with SAVE10', () => {
  const order = {
    id: 1002,
    coupon: 'SAVE10',
    items: [
      line(1, 'Indrayani Basmati Rice 5kg', '1006', 640, 1, 5),
      line(4, 'Cold-Pressed Sunflower Oil 1L', '1512', 190, 2, 5)
    ]
  };

  assert.deepEqual(summarizeInvoice(order), {
    subtotal: 1020,
    discount: 102,
    tax: 45.9,
    cgst: 22.95,
    sgst: 22.95,
    total: 963.9,
    rows: [
      { hsn: '1006', gstPercent: 5, lineTax: 28.8 },
      { hsn: '1512', gstPercent: 5, lineTax: 17.1 }
    ]
  });
  assert.deepEqual(summarizePricing(order), {
    subtotal: 1020,
    discount: 102,
    tax: 45.9,
    cgst: 22.95,
    sgst: 22.95,
    total: 963.9,
    lines: [
      { hsn: '1006', gstPercent: 5, tax: 28.8 },
      { hsn: '1512', gstPercent: 5, tax: 17.1 }
    ]
  });
});

test('invoice matches checkout for order #1004 with capped SAVE10', () => {
  const order = {
    id: 1004,
    coupon: 'SAVE10',
    items: [line(5, 'Cold-Pressed Groundnut Oil 5L', '1508', 1120, 2, 5)]
  };

  assert.deepEqual(summarizeInvoice(order), {
    subtotal: 2240,
    discount: 150,
    tax: 104.5,
    cgst: 52.25,
    sgst: 52.25,
    total: 2194.5,
    rows: [{ hsn: '1508', gstPercent: 5, lineTax: 104.5 }]
  });
  assert.deepEqual(summarizePricing(order), {
    subtotal: 2240,
    discount: 150,
    tax: 104.5,
    cgst: 52.25,
    sgst: 52.25,
    total: 2194.5,
    lines: [{ hsn: '1508', gstPercent: 5, tax: 104.5 }]
  });
});

test('CURRENT BEHAVIOUR: order #1008 with only 18% items and no coupon', () => {
  const order = {
    id: 1008,
    coupon: '',
    items: [
      line(8, 'Assam CTC Masala Chai 250g', '0902', 140, 1, 18),
      line(12, 'Kokum Sherbet Concentrate 750ml', '2106', 180, 2, 18)
    ]
  };

  assert.deepEqual(summarizeInvoice(order), {
    subtotal: 500,
    discount: 0,
    tax: 90,
    cgst: 45,
    sgst: 45,
    total: 590,
    rows: [
      { hsn: '0902', gstPercent: 18, lineTax: 25.2 },
      { hsn: '2106', gstPercent: 18, lineTax: 64.8 }
    ]
  });
  assert.deepEqual(summarizePricing(order), {
    subtotal: 500,
    discount: 0,
    tax: 90,
    cgst: 45,
    sgst: 45,
    total: 590,
    lines: [
      { hsn: '0902', gstPercent: 18, tax: 25.2 },
      { hsn: '2106', gstPercent: 18, tax: 64.8 }
    ]
  });
});

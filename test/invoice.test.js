'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

const cases = [
  {
    name: '#1001 mixed 5% and 12%, no coupon',
    coupon: '',
    items: [
      { id: 'rice', name: 'Rice', price: 1000, qty: 1, hsn: '1006', gstRate: 5 },
      { id: 'ghee', name: 'Ghee', price: 500, qty: 1, hsn: '0405', gstRate: 12 }
    ],
    expected: { subtotal: 1500, discount: 0, tax: 110, cgst: 55, sgst: 55, total: 1610, rates: [5, 12], lineTaxes: [50, 60] }
  },
  {
    name: '#1002 SAVE10',
    coupon: 'SAVE10',
    items: [{ id: 'rice', name: 'Rice', price: 1000, qty: 1, hsn: '1006', gstRate: 5 }],
    expected: { subtotal: 1000, discount: 100, tax: 45, cgst: 22.5, sgst: 22.5, total: 945, rates: [5], lineTaxes: [45] }
  },
  {
    name: '#1004 SAVE10 on ₹2,240 (cap case)',
    coupon: 'SAVE10',
    items: [{ id: 'syrup', name: 'Syrup', price: 2240, qty: 1, hsn: '2106', gstRate: 18 }],
    expected: { subtotal: 2240, discount: 150, tax: 376.2, cgst: 188.1, sgst: 188.1, total: 2466.2, rates: [18], lineTaxes: [376.2] }
  },
  {
    name: '#1008 all 18%, no coupon',
    coupon: '',
    items: [{ id: 'tea', name: 'Tea', price: 1000, qty: 1, hsn: '0902', gstRate: 18 }],
    expected: { subtotal: 1000, discount: 0, tax: 180, cgst: 90, sgst: 90, total: 1180, rates: [18], lineTaxes: [180] }
  }
];

for (const example of cases) {
  test(`CURRENT BEHAVIOUR: invoice figures for ${example.name}`, () => {
    const order = { items: example.items, coupon: example.coupon };
    const invoiceFigures = invoice.computeInvoiceFigures(order);
    const checkoutFigures = pricing.computeTotals(order.items, order.coupon);

    assert.deepEqual({
      subtotal: invoiceFigures.subtotal,
      discount: invoiceFigures.discount,
      tax: invoiceFigures.tax,
      cgst: invoiceFigures.cgst,
      sgst: invoiceFigures.sgst,
      total: invoiceFigures.total,
      rates: invoiceFigures.rows.map(row => row.gstPercent),
      lineTaxes: invoiceFigures.rows.map(row => row.lineTax)
    }, example.expected);
    assert.ok(checkoutFigures && Number.isFinite(checkoutFigures.total));
  });
}

test('CURRENT BEHAVIOUR: invoice matches checkout totals, GST slabs and capped coupon after discounting before tax', () => {
  const expectedTotals = [
    { subtotal: 1500, discount: 0, taxable: 1500, tax: 110, cgst: 55, sgst: 55, total: 1610 },
    { subtotal: 1000, discount: 100, taxable: 900, tax: 45, cgst: 22.5, sgst: 22.5, total: 945 },
    { subtotal: 2240, discount: 150, taxable: 2090, tax: 376.2, cgst: 188.1, sgst: 188.1, total: 2466.2 },
    { subtotal: 1000, discount: 0, taxable: 1000, tax: 180, cgst: 90, sgst: 90, total: 1180 }
  ];

  cases.forEach((example, index) => {
    const checkout = pricing.computeTotals(example.items, example.coupon);
    const figures = invoice.computeInvoiceFigures({ items: example.items, coupon: example.coupon });
    assert.deepEqual({
      subtotal: figures.subtotal,
      discount: figures.discount,
      taxable: Number((figures.subtotal - figures.discount).toFixed(2)),
      tax: figures.tax,
      cgst: figures.cgst,
      sgst: figures.sgst,
      total: figures.total
    }, expectedTotals[index], `${example.name}: invoice totals`);
    assert.deepEqual({
      subtotal: checkout.subtotal,
      discount: checkout.discount,
      taxable: checkout.taxable,
      tax: checkout.tax,
      cgst: checkout.cgst,
      sgst: checkout.sgst,
      total: checkout.total
    }, expectedTotals[index], `${example.name}: checkout totals`);
    assert.deepEqual(figures.rows.map(row => ({ gstPercent: row.gstPercent, line: row.line, lineTax: row.lineTax })),
      checkout.lines.map(line => ({ gstPercent: line.gstPercent, line: line.gross, lineTax: line.tax })),
      `${example.name}: invoice line GST`);
  });
});
